/*
 * Outils communs aux fichiers Excel (.xlsx) et Word (.docx).
 * Ces deux formats sont des archives ZIP qui contiennent des fichiers XML. Aucune bibliothèque n'est nécessaire.
 */

const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const OFFICE = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

/** Sécurise un texte pour le XML et retire les caractères que Word et Excel refusent. */
function xml(v) {
  return e(String(v ?? '').replace(/[^\t\n\r\u{20}-\u{D7FF}\u{E000}-\u{FFFD}\u{10000}-\u{10FFFF}]/gu, ''));
}

/** Compresse des octets avec l'outil du navigateur. Renvoie [octets, méthode] : 8 = compressé, 0 = tel quel. */
async function compresser(bytes) {
  try {
    const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'));
    return [new Uint8Array(await new Response(stream).arrayBuffer()), 8];
  } catch {
    // Ancien navigateur : une archive ZIP non compressée est aussi valable.
    return [bytes, 0];
  }
}

/** Nombres écrits en octets, le plus petit octet d'abord. list : [valeur, nombre d'octets], … */
function octets(list) {
  return Uint8Array.from(
    list.flatMap(([v, size]) => Array.from({ length: size }, (_, i) => (v >>> (8 * i)) & 255))
  );
}

/** Fabrique l'archive. files : chemin dans l'archive => texte ou octets. */
async function zip(files, type) {
  const body = [],
    index = [];
  let position = 0,
    indexSize = 0;
  for (const [path, content] of Object.entries(files)) {
    const name = new TextEncoder().encode(path);
    const data = typeof content === 'string' ? new TextEncoder().encode(content) : content;
    const [small, method] = await compresser(data);
    // Version, options, compression, heure, date (1er janvier 1980), contrôle, tailles et longueur du nom
    const info = [
      [20, 2],
      [0, 2],
      [method, 2],
      [0, 2],
      [33, 2],
      [crc32(data), 4],
      [small.length, 4],
      [data.length, 4],
      [name.length, 2],
      [0, 2]
    ];
    const local = octets([[0x04034b50, 4], ...info]);
    // Le sommaire, placé à la fin, indique la position de chaque fichier.
    const entry = octets([[0x02014b50, 4], [20, 2], ...info, [0, 2], [0, 2], [0, 2], [0, 4], [position, 4]]);
    body.push(local, name, small);
    index.push(entry, name);
    position += local.length + name.length + small.length;
    indexSize += entry.length + name.length;
  }
  const count = Object.keys(files).length;
  const end = octets([
    [0x06054b50, 4],
    [0, 2],
    [0, 2],
    [count, 2],
    [count, 2],
    [indexSize, 4],
    [position, 4],
    [0, 2]
  ]);
  return new Blob([...body, ...index, end], { type });
}

/** Liste des types de contenu, demandée par Word et Excel. */
function officeTypes(parts) {
  return `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/>${Object.entries(
    parts
  )
    .map(
      ([path, type]) =>
        `<Override PartName="/${path}" ContentType="application/vnd.openxmlformats-officedocument.${type}+xml"/>`
    )
    .join('')}</Types>`;
}

/** Liens d'un fichier. links : identifiant => [type, cible]. */
function officeRels(links) {
  return `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${Object.entries(
    links
  )
    .map(([id, [type, to]]) => `<Relationship Id="${id}" Type="${OFFICE}/${type}" Target="${to}"/>`)
    .join('')}</Relationships>`;
}

/** Fabrique le fichier Word ou Excel et le télécharge. */
async function telecharger(name, type, files) {
  telechargerBlob(name, await zip(files, 'application/vnd.openxmlformats-officedocument.' + type));
}

/** Télécharge un fichier déjà prêt : un lien invisible est créé, cliqué, puis retiré. */
function telechargerBlob(name, blob) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}

/* ====================================================================== */

/* Création d'un fichier Excel (.xlsx) mis en forme : titres, couleurs, filtres, totaux et graphique. */

// Statut enregistré => texte et couleurs [texte, fond]
const EXCEL_STATUTS = {
  en_attente: ['En attente', '8A5A00', 'FFF3D6'],
  accepte: ['Accepté', '1E6B3A', 'E3F4E8'],
  actif: ['Actif', '1E6B3A', 'E3F4E8'],
  refuse: ['Refusé', 'A32D28', 'FBE4E2']
};
// Type d'une colonne => format d'affichage Excel
const EXCEL_FORMATS = {
  money: '#,##0" DH"',
  int: '#,##0',
  date: 'dd/mm/yyyy',
  pct: '+0%;-0%;0%',
  gapmoney: '+#,##0" DH";-#,##0" DH";0" DH"',
  gapint: '+#,##0;-#,##0;0'
};

/** Lettre d'une colonne : 0 donne A, 1 donne B. */
const colonne = (i) => String.fromCharCode(65 + i);

/** Numéro d'un style (couleur, fond, format, gras, taille, alignement, bordure). Un nouveau style est ajouté à la liste. */
function excelStyle(
  styles,
  color,
  { fill = '', format = '', bold = false, size = 11, align = '', border = true } = {}
) {
  const key = JSON.stringify([color, fill, format, bold, size, align, border]);
  if (!styles.has(key)) styles.set(key, styles.size + 1);
  return styles.get(key);
}

/** Fichier des styles, écrit à partir de la liste. */
function excelStyles(styles) {
  let fonts = '',
    fills = '',
    xfs = '';
  const codes = Object.values(EXCEL_FORMATS),
    count = styles.size;
  [...styles.keys()]
    .map((key) => JSON.parse(key))
    .forEach(([color, fill, format, bold, size, align, border], i) => {
      fonts += `<font>${bold ? '<b/>' : ''}<sz val="${size}"/><color rgb="FF${color}"/><name val="Calibri"/></font>`;
      fills += fill
        ? `<fill><patternFill patternType="solid"><fgColor rgb="FF${fill}"/></patternFill></fill>`
        : '<fill><patternFill patternType="none"/></fill>';
      xfs += `<xf numFmtId="${format ? 164 + codes.indexOf(format) : 0}" fontId="${i + 1}" fillId="${i + 2}" borderId="${Number(border)}" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center"${align ? ` horizontal="${align}"` : ''} wrapText="${Number(size === 11 && !format)}"/></xf>`;
    });
  const line = (side) => `<${side} style="thin"><color rgb="FFC9E3F4"/></${side}>`;
  return (
    `${XML}<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="${codes.length}">${codes.map((f, i) => `<numFmt numFmtId="${164 + i}" formatCode="${xml(f)}"/>`).join('')}</numFmts>` +
    `<fonts count="${count + 1}"><font><sz val="11"/><name val="Calibri"/></font>${fonts}</fonts>` +
    `<fills count="${count + 2}"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>${fills}</fills>` +
    `<borders count="2"><border/><border>${['left', 'right', 'top', 'bottom'].map(line).join('')}</border></borders>` +
    `<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="${count + 1}"><xf xfId="0"/>${xfs}</cellXfs></styleSheet>`
  );
}

/** Une cellule. Un texte est écrit comme texte : Excel ne l'exécute jamais comme une formule. */
function excelCell(ref, v, style, formula = '') {
  if (v === null || v === undefined || v === '') return `<c r="${ref}" s="${style}"/>`;
  if (typeof v === 'number')
    return `<c r="${ref}" s="${style}">${formula ? `<f>${formula}</f>` : ''}<v>${v}</v></c>`;
  return `<c r="${ref}" s="${style}" t="inlineStr"><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
}

/** Couleurs, format et valeur d'une cellule selon le type de sa colonne. odd : une ligne sur deux a un fond clair. */
function excelValue(styles, v, type, odd) {
  let color = '123F5F',
    fill = odd ? 'F3FAFE' : '',
    bold = false;
  if (type === 'status') {
    [v, color, fill] = EXCEL_STATUTS[v];
    bold = true;
  }
  // Date Excel : nombre de jours depuis le 30 décembre 1899
  if (type === 'date') v = Date.parse(v.slice(0, 10) + 'T00:00:00Z') / 86400000 + 25569;
  // Écarts : vert pour une hausse, rouge pour une baisse
  if (['pct', 'gapmoney', 'gapint'].includes(type) && typeof v === 'number' && v !== 0) {
    color = v > 0 ? '1E6B3A' : 'A32D28';
    bold = true;
  }
  const format = EXCEL_FORMATS[type] || '';
  const align = type === 'status' ? 'center' : format && type !== 'date' ? 'right' : 'left';
  return [v, excelStyle(styles, color, { fill, format, bold, align })];
}

/**
 * Une feuille. s contient : title, sub, widths (largeurs), filter (true : filtres et titres fixes) et tables.
 * Une table contient : caption, head, types (type de chaque colonne), rows, total (numéros des colonnes à
 * additionner). Une cellule peut être une valeur, ou [valeur, type] pour changer son type.
 */
function excelSheet(s, styles) {
  const cols = s.widths.length,
    last = colonne(cols - 1);
  const line = (r, cells, height) => `<row r="${r}" ht="${height}" customHeight="1">${cells}</row>`;
  // Bandeau du titre et ligne d'information, sur toute la largeur
  const band = (r, text, style) =>
    s.widths.map((_, i) => excelCell(colonne(i) + r, i ? '' : text, style)).join('');
  let rows =
    line(
      1,
      band(1, s.title, excelStyle(styles, 'FFFFFF', { fill: '168BD2', bold: true, size: 18, border: false })),
      36
    ) +
    line(2, band(2, s.sub, excelStyle(styles, '3F6480', { fill: 'F3FAFE', size: 10, border: false })), 22);
  let r = 4,
    filter = '';
  for (const table of s.tables) {
    if (table.caption) {
      rows += line(
        r,
        excelCell(
          'A' + r,
          table.caption,
          excelStyle(styles, '123F5F', { bold: true, size: 13, border: false })
        ),
        24
      );
      r++;
    }
    rows += line(
      r,
      table.head
        .map((text, i) =>
          excelCell(
            colonne(i) + r,
            text,
            excelStyle(styles, 'FFFFFF', {
              fill: '123F5F',
              bold: true,
              align: EXCEL_FORMATS[table.types[i]] && table.types[i] !== 'date' ? 'right' : 'left'
            })
          )
        )
        .join(''),
      32
    );
    const head = r++;
    table.rows.forEach((row, k) => {
      rows += line(
        r,
        row
          .map((cell, i) => {
            const [v, type] = Array.isArray(cell) ? cell : [cell, table.types[i]];
            return excelCell(colonne(i) + r, ...excelValue(styles, v, type, k % 2));
          })
          .join(''),
        20
      );
      r++;
    });
    table.range = [head, r - 1];
    // Ligne de total, avec de vraies formules
    if (table.total && table.rows.length) {
      rows += line(
        r,
        table.head
          .map((_, i) => {
            const sum = table.total.includes(i),
              L = colonne(i);
            const style = excelStyle(styles, '123F5F', {
              fill: 'D9EEFC',
              format: sum ? EXCEL_FORMATS[table.types[i]] : '',
              bold: true,
              align: sum ? 'right' : 'left'
            });
            return excelCell(
              L + r,
              sum ? somme(table.rows.map((row) => row[i])) : i ? '' : 'Total',
              style,
              sum ? `SUM(${L}${head + 1}:${L}${r - 1})` : ''
            );
          })
          .join(''),
        24
      );
      r++;
    }
    if (s.filter) filter = `<autoFilter ref="A${head}:${last}${table.range[1]}"/>`;
    r++;
  }
  // Le graphique se place sous les tableaux.
  s.next = r;
  const widths = s.widths
    .map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`)
    .join('');
  const freeze = filter ? '<pane ySplit="4" topLeftCell="A5" activePane="bottomLeft" state="frozen"/>' : '';
  // Impression : A4, toute la largeur sur une page (et toute la feuille s'il y a un graphique), numéro de page
  return (
    `${XML}<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${OFFICE}"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>` +
    `<sheetViews><sheetView showGridLines="0" workbookViewId="0">${freeze}</sheetView></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${widths}</cols><sheetData>${rows}</sheetData>${filter}<mergeCells count="2"><mergeCell ref="A1:${last}1"/><mergeCell ref="A2:${last}2"/></mergeCells>` +
    `<printOptions horizontalCentered="1"/><pageMargins left="0.4" right="0.4" top="0.5" bottom="0.6" header="0.3" footer="0.3"/><pageSetup paperSize="9" orientation="landscape" fitToWidth="1" fitToHeight="${s.chart ? 1 : 0}"/><headerFooter><oddFooter>&amp;LSOS VILLAGES&amp;RPage &amp;P / &amp;N</oddFooter></headerFooter>${s.chart ? '<drawing r:id="rId1"/>' : ''}</worksheet>`
  );
}

/** Graphique en barres lié aux cellules d'une table. s.chart : title, table (numéro) et cols (colonnes). */
function excelChart(s) {
  const table = s.tables[s.chart.table],
    [from, to] = table.range,
    sheet = `'${s.name}'!`;
  const points = (list) =>
    `<c:ptCount val="${list.length}"/>${list.map((v, i) => `<c:pt idx="${i}"><c:v>${xml(v)}</c:v></c:pt>`).join('')}`;
  const series = s.chart.cols
    .map((c, k) => {
      const L = colonne(c);
      return (
        `<c:ser><c:idx val="${k}"/><c:order val="${k}"/><c:tx><c:strRef><c:f>${sheet}$${L}$${from}</c:f><c:strCache>${points([table.head[c]])}</c:strCache></c:strRef></c:tx><c:spPr><a:solidFill><a:srgbClr val="${['A8D8F5', '168BD2'][k]}"/></a:solidFill></c:spPr><c:invertIfNegative val="0"/>` +
        `<c:cat><c:strRef><c:f>${sheet}$A$${from + 1}:$A$${to}</c:f><c:strCache>${points(table.rows.map((row) => row[0]))}</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>${sheet}$${L}$${from + 1}:$${L}$${to}</c:f><c:numCache><c:formatCode>General</c:formatCode>${points(table.rows.map((row) => row[c]))}</c:numCache></c:numRef></c:val></c:ser>`
      );
    })
    .join('');
  const color = '<a:solidFill><a:srgbClr val="123F5F"/></a:solidFill>';
  const text = (size, bold) => `<a:pPr><a:defRPr sz="${size}" b="${bold}">${color}</a:defRPr></a:pPr>`;
  const font = `<c:txPr><a:bodyPr/><a:p>${text(1000, 0)}<a:endParaRPr lang="fr-FR"/></a:p></c:txPr>`;
  const axis = (id, side) =>
    `<c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${side}"/>`;
  const ticks = '<c:majorTickMark val="none"/><c:minorTickMark val="none"/><c:tickLblPos val="nextTo"/>';
  return (
    `${XML}<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><c:roundedCorners val="0"/><c:chart>` +
    `<c:title><c:tx><c:rich><a:bodyPr/><a:p>${text(1300, 1)}<a:r><a:rPr lang="fr-FR" sz="1300" b="1">${color}</a:rPr><a:t>${xml(s.chart.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>` +
    `<c:plotArea><c:layout/><c:barChart><c:barDir val="col"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series}<c:gapWidth val="70"/><c:axId val="1"/><c:axId val="2"/></c:barChart>` +
    `<c:catAx>${axis(1, 'b')}${ticks}${font}<c:crossAx val="2"/></c:catAx>` +
    `<c:valAx>${axis(2, 'l')}<c:majorGridlines><c:spPr><a:ln><a:solidFill><a:srgbClr val="D9EEFC"/></a:solidFill></a:ln></c:spPr></c:majorGridlines><c:numFmt formatCode="#,##0" sourceLinked="0"/>${ticks}<c:spPr><a:ln><a:noFill/></a:ln></c:spPr>${font}<c:crossAx val="1"/></c:valAx></c:plotArea>` +
    `<c:legend><c:legendPos val="b"/><c:overlay val="0"/>${font}</c:legend><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`
  );
}

/** Place du graphique dans la feuille : sous les tableaux, sur toute la largeur. */
function excelDrawing(s) {
  const point = (tag, col, row) =>
    `<xdr:${tag}><xdr:col>${col}</xdr:col><xdr:colOff>0</xdr:colOff><xdr:row>${row}</xdr:row><xdr:rowOff>0</xdr:rowOff></xdr:${tag}>`;
  const uri = 'http://schemas.openxmlformats.org/drawingml/2006/chart';
  return `${XML}<xdr:wsDr xmlns:xdr="http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><xdr:twoCellAnchor>${point('from', 0, s.next - 1)}${point('to', s.widths.length, s.next + 16)}<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="2" name="Graphique" descr="${xml(s.chart.title)}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${uri}"><c:chart xmlns:c="${uri}" xmlns:r="${OFFICE}" r:id="rId1"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor></xdr:wsDr>`;
}

/** Assemble les feuilles et télécharge le fichier. */
function excel(name, sheets) {
  const styles = new Map(),
    files = {},
    links = {};
  const parts = { 'xl/workbook.xml': 'spreadsheetml.sheet.main', 'xl/styles.xml': 'spreadsheetml.styles' };
  let list = '',
    titles = '';
  sheets.forEach((s, i) => {
    const k = i + 1;
    files[`xl/worksheets/sheet${k}.xml`] = excelSheet(s, styles);
    parts[`xl/worksheets/sheet${k}.xml`] = 'spreadsheetml.worksheet';
    links['rId' + k] = ['worksheet', `worksheets/sheet${k}.xml`];
    list += `<sheet name="${xml(s.name)}" sheetId="${k}" r:id="rId${k}"/>`;
    // Listes longues : la ligne des titres est répétée sur chaque page imprimée.
    if (s.filter)
      titles += `<definedName name="_xlnm.Print_Titles" localSheetId="${i}">'${xml(s.name)}'!$4:$4</definedName>`;
    if (!s.chart) return;
    files[`xl/worksheets/_rels/sheet${k}.xml.rels`] = officeRels({
      rId1: ['drawing', `../drawings/drawing${k}.xml`]
    });
    files[`xl/drawings/_rels/drawing${k}.xml.rels`] = officeRels({
      rId1: ['chart', `../charts/chart${k}.xml`]
    });
    files[`xl/drawings/drawing${k}.xml`] = excelDrawing(s);
    files[`xl/charts/chart${k}.xml`] = excelChart(s);
    parts[`xl/drawings/drawing${k}.xml`] = 'drawing';
    parts[`xl/charts/chart${k}.xml`] = 'drawingml.chart';
  });
  links.rIdS = ['styles', 'styles.xml'];
  return telecharger(name + '.xlsx', 'spreadsheetml.sheet', {
    '[Content_Types].xml': officeTypes(parts),
    '_rels/.rels': officeRels({ rId1: ['officeDocument', 'xl/workbook.xml'] }),
    ...files,
    'xl/styles.xml': excelStyles(styles),
    'xl/workbook.xml': `${XML}<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="${OFFICE}"><sheets>${list}</sheets>${titles ? `<definedNames>${titles}</definedNames>` : ''}</workbook>`,
    'xl/_rels/workbook.xml.rels': officeRels(links)
  });
}

/* ====================================================================== */

/* Logo du rapport Word (image PNG écrite en texte base64 : un fichier local ne peut pas être lu par JavaScript). */
const LOGO_PNG = 'iVBORw0KGgoAAAANSUhEUgAAAjAAAACjCAMAAACjQtSZAAABgFBMVEX+/v4GmOgGovAGiOUJh9uT1fQwpulyxfBRtuzL6vkCedip2vS05PiJyu9quepKqecqmeQLk9zW8vsBe+Isltw3su9ZwvIlitp70fYBbNZLpN2a4foljONDnONFmtszod5krOSCvee98Pxrst4Abebg7vkBXNAFaL6gz/AfoN8lfNRhp9gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABI3IrjAAAAgHRSTlP//////////////////////////////////////////////////////////wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJXWOW8AADdRSURBVHja7Z1ne6PIsoCNyCIIoeTxOMyevefG////bqWONNCyNZ61H/FldywJIfqlunI9PPzOY6xnjof7cT9GOFo8GnXkywe/iT7S1vjp8X4TvzkgKCyEEYGgfNfx+Pgon1f03G/v92KF1pWX+FEW/Xyu4DidTgUe8p+146QO/OwZDsJHuGnv2HwHVkCm/FScnIkSWnFY/Q0cyXXHxj0YoOqMMocFTl3fqfmiB28+vOsYTk6FWe7k44fGpiKRA19F29RdSf56exALFSTFiJPNTWHxxY5sWbBNPSIzd0nzhYRLC7AIKgYP+s88K5u4Yx0e2qNQr7nLmS+CC+xC5+qkhMr6CsfTEiOaSNbAFoW7U3tfjS+AC9Gil3Zjk8FLHlj1W9FiU3OqyruU+ccfTV5WxWYdhd8MDJ+0uCPzD5cuE1yu2m1uDUySFIhMc1d//7m70QSX2wJzPTOETP1B/8BiPKuuKWKxEPACBwNENJZeX/mzc+45T9MYE3Jbfgv64ZcudP02XfNsjk1Xnjbvtn5uTswejizbJ7QvvR+XtungKLsubwKe5LGBl3s8SnxDUOrCO9Bp2XUzr3d47ski4Z/5r7X5X9zy8d0hXaAJnibmq9R15vxTAu8x4T7rGP0P802Kxa0NipffgEw0LUwMSpl3Cxm4xX2/46Pqp+C1XYkvH4/HAf7TT7c/PsETHsETPNQdnb/3L7Dp8K9djf/XmzfQn6tuSgy8C75h8XfiVz0Fvko+T7/kZRhe8Ke63wAnJ8do1esDfkxXaydKCa/zTarKrom6121XFcnHPCy/ARi9Mb2PmBZucTEkaZpmIKsGAK/xV6k4ZurAN3h3Cxf7uJeX90cgwCem+evpkmXwiota2+0u22zoYadr+pfnNC3KltZ8B+8edp3/a8a8hwvZ78pm/td0PV3rW9+EHowKfqj5JTv7hsG3Dvq2Dnjg/xVyHlJEzNpHPp2NxctkUb2F/mTFF9b7ncQgD0gL8YLHERbEWtem3MESbPWBS+k8vyAP9BtoIYAoj5gGVhFePXoMwJ+3P7Z7AAbQeT4cDknFwAzw52w34Q7WdL8lwubp71/pUrIpbih73F+yhx/SmosZ1E2QXyLnYV763cB3iQ641323eq+b0pIvIZv5hgIneQcxqMlcrcjAQzDIPYA7gneJiNGv452ybjLdxMtgCRECStOCRzIhBhYjQwYKRzbA+mcETDsCMCkBg6/XPQDzYzvlgj6w3SZ9vrAhHfkij/6n4aXhYi6U/ie1bljTJ3gJ+kfKfxiYHB6qRLFC/xNBDNyZwSbCkyx/GpgkoaW6UsagIObfDzszCOwU79JlV5rbWNDN1VsS38ajRgLky57fALsR6VNZlg6VezNZNKBssJe6LQvkE/ehWkkYAqZEYLIgMPvJWfw1glOm8Csuv7qHKbTbA/7WocAteIv/GvQNa/DBORxoX6ZtnsQNX0RTshAmtxfqsPgP/0cGrmVBd7m1EvM+YK4nhgVxMlCMAffpFB/urMrVmu5EQO+LAtS9Ytjzv9Xdwkc6o32KiEMRnMK/Cm+xebWyfdXZGklFH63ykbk9pLIllXAV2/SlnAJTrQCTw/dk8IMOkz0JyUeZAo8GqLKg+xaIBxCjrrSpWITwD9mReluwRg7fm/A+VGCuQAVmckofzZdUw7IaloG5HTJXoyKaLxFT5tcJGPjt8LCgsxh8HHk1ZD+AmCeFA60p8gA2BRre/U4Rwze66ZEokCk7tLjBCinw0Z1orDU8bRmCVJo/j2UF55ITBYDZhYBJFoEReUnQunsS/VDiBRhAJZs0NyRGqUpNtSFe4HV4dDo56PFr8MOEGt4mMJdOCQmj3YKIIfsoXXTRe//6ZGAYGdJ822sEzA7XSWvLSAxuBwJMToJhi3psiQ4ayOcoiZgf8gT/m9VZWOmSLKcxJ+E9AQakyZBmvP0YiAoknLe/ADBFEJhsEZi+EC0DdXf7EnLacJAX+al1zsRoOcHAgGqitJqxVilH9NY02VRsDdRIDBJk4z+91GVeNjNW0yftR9q4hmu8QvGFu8brpNeRVMML3OxRlhR5IWV6lJUnWaF00hotJHyDWtwxP6NhMNnfYUNPM9fAwW0KRVc+XgPMooShDVZtz2/W5/GUpIRUWgDXyDaIGKXFCDC7sg0vfmqEN9nYQzosSBjSkpOrgEk+V4Ex1nXBSxC3I7EKY4BhH5s4zVp8oFEttRQjlCGk55BAxj2AgWm1axPUg4kvB286KtSJORMIHVxW+eRNgEHVOUvJgkX3QNV4qhroJ9aGjTIG/9bz7WJgholLgK+dgWmt8BD6GZt5BWZlP8It6Ha+vI8k5tGm1FwJjO3AYR+9yPGEBIyjSI+4T6FiTA43XGgHGLyZmENaTx5+lFapeYBbFFWwI9FTOkYBMxIw21lgwPuHUgyTEhN08GkBULPvwFPw4EqRbfmxqPSS1bQgYRrL5d8teHthZ19TYIyRzYmaHyHmw9mc0ZYSLr7W5h78KGDd4cJlvlZUl+Q+IWmBOg+qBo5x1jaBdAtACylQz7NIKoRRa6uREmY7VPnsBkvyEB7/wQgvsXDhd278GwNKetlZVtIMMHmldRg7VDp/k3G3W9mRFCCcqH0q3k9MOOeFMIyVMfF6Lyq97IXpp8+LWjhvi0NzmNVeSCom4g4ZurFWoiu4A23Rmmq1eq39HAqYobeAmfphWjKr54HBSAO4k8FBgN6jTMOptNYAgiaVns1q1GHG6WNVJNPnakFwl1VkKhOkv2GeLaSFqxDlDYDB01LlyqnYxAEzRGsx2m+HN6PzBAM7T6ZqYIO6MPlt25qeXXLTVGSuLrEJGKRabtAur6XATYAhiw3MaeAYvYmZDWex+iCJHwb1e6lDbFUORMsCiu9SRLJas6bxysJitqQUm+Umqv1BYDChrlT1k8BMpIhpokWMBJLA/Vl52QsCzGSDo5ihANPmpMyijvm2o8/P7uvsLVWrjdYUBRJrOeWHgeHAweUJtVb0CaLYyy1gVrZqAQaZwEOyORqln0tcYMAg90qCBVxmHC8OfOjeeQ8xk7Oe859YuMalcmVVxOyN8f5esQDYewHqImYn1DYwqGWMk88cybAu0QMGqyuxgz0wA7dzpjST1R1URUe1Q2mjGoF5JvtnBZjdAjCtCBjy5fdvexOhqLsJMCMnhLUmH0p5enn/h+ABHDuJF7USGiBkhsJPjAhoMGkcL15mHhPzEWA2KAJHqw7qsYral67QYijkb8Kwg9FmWIcMAJP3DAw+wOQAy3S86VjYEWB/J0u32nf3eMLELxVCYGC2HwKm6UGDyV7pUyP6h/QeNAWmBiNHZIhK2yJgDipkn2E8Sl/DaAUfJZIy/0TWj9VmHRjkZfR1JZ2b9151F3kZvdK582mzbq4VVX5VOox1N1L9XHUxwHDkf2/yGyAWE1YNcdvRwAAUe8qkaN8BTNCs5h3J8lGjFlM1LjDmF+wo5QUTqSQEQVaSE2XVP1G56hKKUm3RPezm0vgPRtx+NE6N1nNxjUvGjyVSgss4zfkLEqNj5lda1uh4YX1LAQOZRSzKu18DBQyXgcHP97s3ilMzMtP0BhMZVM7eluICOlZMatHHgCEnjEpHIN0sw2Dn6Ogwox3aEjrEFeQDk23t1Jux5QyqlEKWhwPFEMYZczBiDyjOoQUavc9eC0zwrIjhZhWYqyJKrU4nS1PSYAfMkKpJwmxngTEeV/Bi9dWuOB7lNgf9pSqd4YiQkPcPdiSlnH8cGMmEyURFEmBYp54ovbUoXltyDwylAoazNN7eChY/tD1bwr2smBlGpgingdaPpwgBUz22Yel0iqovCGXwQWZ3+Kzto2CoA5zeSYXg8brKmb7CLJGENdgdmsj5LDDVcetmvsEJMJL9dLxkmRATQJ03DdiGwIys2Bfb2sBEKL2UuBfab8H0vdCVE4McWlREKs+bviiQMAOkKNPFovIuwGA8ff9WKRtJW0kaGbxNkOLBiRFpWMa0MTvS3PIotJejBjPZLfuZTIVxTZteQnihULzjByihpLuenXIIzCRVEiOOFGJy8+dQzvRPktxbhOIsuQoF5RTCxN3uYRaY7DpgSGRRHgbULbSN8uazMGLngQVMTpUDIBTxxzIwOQNzrCj7QWyocVJlkpPKx7pvUIzHATO3ASwpQBu9j1x5VhExy3vbdXkxqogC5QwScwER03JyQzZRpNryjWOS/vWRoKK8WRAeeTCYjIYv+GtgC9zbVAkwbBO/CxhKLBYzjfKjBnZhEu2cMWdHD6l3XNdLyp8FTFEGSwJ196+R9l/amNIkcCGgMWxmA0f6OM0B00Y6icMhoZnouSjTK8BEqr12TAQrvEqKUKNkbyVNbhJeySWrKhDdrzFYfczCL1IUClXdApNBjdfuFsBwcg0jc3x5OQ6DeuhYxUaHtu/PrFuOfmtgMLa1Cy0lPAmWd6Nm+RXOoBoDOu8UmGouk6buqtvHEMef5WltS1q4pkklWecUCTAlBAzn3Pq2mqRig/CmP+PDWjtuznlgOgoKck5tllmKTnMVMAGll5Nr1HG5ZGliuzA5euw/RJQu5gCzDQKDRrXjeSH/NgIzfTNqZxHAdJ8KTLsMzCbeTuIKM3tlagbmiWs/KF3XTpdhldfsSCPWsNmOT6odMv6Q0LKmnOGEXrvxPcAErKSagkcWMEeVT8tSTO9Jzi2F8yX0cGiz+pCExCa4bgv0LtlipEBgAiGYNmAkhbakem5L2iVpeustiSXM5gbAgPPicrnY2bMtaboEDKCxzziwmLd22tE+YwFT0z1/OUKCXhMHDIkYKYIarK/9KDBsRWN0AsozX6g8UTYl1pMopZfiRM2Dm0EFH7L8MIeQhGm5xM3SOxaAEem/Aszc4oxC9vuOOc0oSoeJCkDW3S8MI9p7sSRNPeGnG9BuM/LEndUWjk8bl5XwnW2o0NDKn207pcOM4chVlipgrAeCgdkeq8Y2qwNRT1Gq6kDQnQKgT5U4/NExlJhkUZBtQkxrubg5a8EChqLpYyh9Do0sE2UrqyS8JdnO2kVgmpmlrT4AzByGYqyvARMRHcAMkh/ogqs4NYFiiVRBRDHfWqRFJmH9ulZJ4GR4i3Ei/xqVCjNk5uXQnqT8ybblLRKGzQ5YIMrOhk2g4YbYkmeAuRT0rjKXDtn8Ss1Lj/YXKGTYFRu0d4l4JOKYsRL/a7aPy0qKjVxg6FZgfgM1WcbnhIA5kApErbbJNc5W0rS8Mg6YzUwCiiRSLPXpGBaSFM5zZ40EZoyRMFhVgnUmWCWCTobBsoAkxztLOV0GXTVo3lB1JN8r0ZGxWLJGz1bHZjnUNrczua4aGPvxFNnhAIO1dSAt/uZeC7iKDRercAZC31PdPBHS7Qbxupju15iASXfRdsXgSfmXln0xSCiRhaGd3kCNKEpMhcOfpVRcoi3nu6AKDsapyyMGmLndQ6VqzeFC1YbFlf7jUeKPK8BsYrKomv6V4j+Uc0eurIR5kKe/KUWZxDJcrO867t1qWimUpYcbG2nsqJokm6sKJOVUgKmsTauRIli6ZgEGo8JHOV7/768GzTaqooKLLYo3+CsUzcNl/9XJ3uJ9qSTWShqVJOZKIRtsWDpE70oYPDlUsFGKI+nMjc7wxJcA0WrH4YFghQHovJsYYMJFzer2zORq7yi4vpDiEo5Q1Wt+uyuAAREjtcjpMwZPUg4GGZ2kwco12pb2kAmigkWm+roW7x54P0DRxNDAluvYmrlETVWI7RSaNeULJfFZwHDVqip1vjz9RcBAfPBg+gaQjQ6kMwu+MiwKpIqRqiLylMJEpk46KSyl92BWKzW+OVUqi9kww8DRpDQUGoZrDwaDAilLoe0D0njQJpjvtQDyrl5IitoEBRd7j1fDmFHAcOsFWRRViW5X40MfDhYhJobr2jdUHCm27OXCn19QuDkA6TDJl/EqwIjSS/E9RcuP//qv7fHvvG3IDN5auFCt545CghgNbII5fmr35Fwxkl2IHKVK0aZFr7e07xxS66DCyNzaKvSf53h5+HleBWZ+U2pJngeAwevVQmk+3hTelDgwsLkRMFazjh+mnYedHc/tPhQr/EzbPKCae7RkQUbVP+N86dwR1dvLk1/JetE+XFFQKXKuiNm+/s3RLbyhOseJeCiopJvAaH1xNtDfxenRiJp7UJdZnfGTspPVpcWESQ6SqoZcNjSm5TD16cwHBmaAgVwnNzdxbDhgkvodFvb0k/f6rlrxJrs90MxWBxpYsYlKlKjiMhzQnFB9MICIi98wqKY3DKaf0M5LUMQMrBeM/JKUgZyAxWY78O4n0El2XrMM7N1yFMmGtqXkF7AGA6Lr+MQV0ZL3xAdpGjvUgDHSHmhwBXVHmFGp91f6JSlrWazBlqTYqiyrYXKoZ8NkUEnFfvhHjlHJMMHsOPoGV8A4otQDJg0DszFFquLkfQSZF5eKdYpMicFo2k4tBN7/KaP4Bk5ypUZf9UzLsyf0GoPyuzhwpaYec92kQoj8J6plGVZfWr3D/v6bvxUNWnOoFAQyXPxcBO3Sr6x1qTk9YWCq4TIxxK4uJdCyrLf6r0ENE6i7hblJwRhlfrqizTJlgY882gRbs2IWm53cOQGmXgVGuvCOTou9SGAWNoZJaK1TVmow7x+LIXUKbFAPx5AUtUQMd1X0w+LNtKtgTW6VWl8QnsoeO9bWoVeksyfe71C3Rn679QBgrLkUEEYv+IqTI/yvtW9GjWVv/OHZWpP6MRoY5RWSghAuTEqdN2QuMMpxaMrk3JZ1pp1amZMHCx0Ap01UX4jrSgdoDWUBwneiVh0mZ4tyahkC9vBwmzkOdLaZV+r45qejf5aRf0mY6nr5J5i7MKuixaTb2YYPzaapaATB9HUfmE4pvZslYPCsqt0PUbiJBqa7TyH45OMaYKiuB4A5n7lC0beOPGAoO4N7apySZWCob/MjjE5BL18RXYAwVOUdmM8GpjxFjSlRy1rhnEaTg283cHGky5697aRj2El5vsqrMrpP50fZ6noaiRGXT74r7/3k/3HAmLWlQtmcqmTPVNG6AAxJGO4lUM8bYtJChPRe0NGo+BE3plO01nsH5p8JjJpCQ7oQ5Zaf2RmX2sDspcck+5xUc7F2+Ss2BSm9be2NxliRMteZSffjVkcbBQxIl7NjaLFVXUz0GEOMAINJSstJ5jSoxG2KAMigLyYm5+4OzD8RGNdVYpcTTjXfvXZqs/MeC3SKFV7amYEqm7uE+XLAkG+6Oj/+bIPlhFyybFtKmVFrSYlpVehxUwQscUopHIMOgcdSD4T7UEbM/bgxMMVy/yD0u+QzrnAUMhuHGIw5SnCV+11i86GTOE3KaiJrFjrBkyozvzFd2fTjfnwCMGhEd9RAaFwcTmCIkaEGFCuj3QpiCZLRtyF2vNbRy7Mm6hzCSqdgS2mVsXcH5pMPSM8vlhSXZs0VrhSZVPNCxhQnDyIwj5LRV6DS7JZJrk5YwW4xZ3HL2MiYFM+quwPzucCEMnp1oDEmmNF2RsZwyz3USVrJDQdgSgVMKynjtvqyttxjnQc2JqvV3R2YfwgwxEtk7oBtLEkmmuomcDqXNjDYfXFjeGnjenk/mslPGy8JNKL4ceTkeD2xjrqjBWKTbW1PXZSj0f83WmcLBKIxpjxaBblt647L8z8yG1sM/X20QoajamfoHfaPqs38ylvbBHM2b7B90Mo5WH9Rfe7DwEiYIL0mcDjaDRg9YHbrwOBgOjv9oyynwxC5uLGVtDDq2+wedkrJNC+loYQClUVjTmB/rZNjgykIZcidwJMpvavjrAO+Zv7/0KF/U9t0+pvXuhveDJirHBxoXm8SVQVhZcBgHYlyCduih8r1rhmUFU4LjptT0fR+DhtkLrkpdVBZcLm8SoZcQ1lEPBqG/0tH36kiNihSrbwxWvQVuswA64VM20H5Wvsb6R1DMZ35qCZHus8SNenDB2yUOXvT4+2o/BMjn3x4fn6mRKj+tgH9NhznsayXcYxaTzKdC9OfqzLAcCNV5TLhkqOoUXyW+3dsA8SkMQ2eudWLLkaUqY2F08Cte8L+Hy90a2tOk00T/Xb+z5MqL5Qc8noylkK1xjDp1MrlnbnjA2pVCjfRwHBgQKYbqtmd7KlzENUtUVh3v5cKbhO+48JeHK1BieCU8s6VKc0tgXkMAWOs1TbPY2bSjwy++p0yaRQlgAZG51PiExwzgLJ2UsxCylYa065XOjEcrImOPPbRevQAGKh1O6oaZWoVb+dq8MA8qpuFNro4heBoewxxmbnkyDRfPaSpyhqH2gD4yGXXueP+fljVlPpH7milM6fz05irkTitamiTuddGxx5TXZGoQZLA8ZupvPKWxASB0Zn8uBuD4y5id0JiqrNcmbXPgaBUwKgSpNGMhljrllpZizp1GKVXAXNw7jI17tKPMUkYaNPUzgCDr77+xRImYerenCk3BS5RcuIS1U6A0QIGXgRg+s65IgBG6rudjmc8lNEZKztyX5eCgbEqYlK7rAkZblsuLzK1JIjM8y2JCQKj5Tzl78eN5RybXPmD7aoSCxhtd8FjEKOIgWQfLM3Ysq+clNF8HRjqR8sNi2n0rtSTmOJoXMEsVSXKXA2WqJx91ESgCODvztTNukMjqT0vjnM85a0NDLWR5krhNLuYjiO8ralF9q+VqpUyOzWMRndhDT0BAzhbpTzWjoStYLF/EOOCadxYv3j4j/9AYurfCYyeiNHyNrCcmz8qc0+lltaur+WsgaEUcneqcxOeQm/a2ZvNcQwBk8YDQy3RqV55p6Y6avGETT8yqRKreXnk7drS+UsXWqdUfiYqg5kkAnVfp0cjog5q8iKlnmOpge5vmauxsNvMaxmC15ryHE9L5bGAwVYB1Y5HTxaJtP94e3ri6ezIE3SFIF7QR99RBwYgZmmq8dWRgSrQqCFXZUen1YEHpOTM210EzMbOwGqdefRlN5sBxROc9KIGJUw6RANDQx+pY4Ea7mxKEwPAcGMF5VDRedYMzMEthFXAVBYwW2Q9byX13Dbkpf+qyAXn3pr6NruQn4EhOwE8RFwlwOXyGe2sVI7c0cAJEW4J9ap44LkaBxQxvxOYTaUnZEhnxgVgaNaU5TcY7UnpakuyJi3ZxKBqfJoPBtHWbUTMdOAKD6yLBUZb/GR3DpndwiOvzHRxBUz4whoenrTd2g2FAsBQxw4Up6M63EkpZLdlmdczxABjixgLGO3yqylTgGwjfg7qUV8INelopVyDVODnX78XGFlT5d5f0mGwQ7kVEpr4SywdxmxLVkxhKRhEvGoRM00NjAQmJ2DsPgRsnOJDLtZxzl18eqPDZGGxOgowqSNiVMsTA0wWai9ull9K/zNnpprV4iV1RjMqYJy+BSNVKTs7o2jfTtsoNEmxe/OnSBgBZjHnhBQW3Xp/nPjXPGAsFzKrOsNCuFn2JHlH0EqKB8YpS66pE51Z87zCf7wYYA5ZeJwqrfaBPStbvWu0EwkTHJFiz/QCoFgFKWwRo4BR+vxouof5wFBZu9/WyADTun7uGyq9AWBO6pnmObPLvjGeLVqwOmv0XVVMgsBUhTu3RmYrlMVKfgK1W9QipvkwMO6jzL12q1zNrVIajQKmWwVG2zgaGGWXU0+gqpkJ77PTjqc2ui0eNDCJ3VQZ1yEITDZpKTIFRsJcD79V6TVNF4Y0WwGmoa2UiJkBpnSBkSZY2N43TRfT/iUexZ2Lp6UH6TXAHLzGB430PdRtqF5fd2rUHu06M1sS7SepOOXUvtWqcY70z3YZGO6wd9xBX4Vi8Odca2Ds7kFwRZvps9WypAoCM1R5O/6u/KmAWc0Ok5F07ixZziCgVcXO+2VriQFdrlacy4lWkxtZtFmMWJtOom2bBwVMPDCJ673ifQOA4fuNIcWuebCAGfqZ1gUETCJdqvjbNTCdAibdpjMtZVkHB32pw8FQRsi5wKjIXLMKjP1xilHwVImqa+rfldK7CdfcUxLUQObCuJxBRbN2C1WCVMDNNPWNp9IDhmNkNYcrk2WnoHR0RWu8nIaSooHBR1p1DrS0mCKzGp+i3Hbm+ZJZbY7aAEPthIrjPtN9NmmdD8o6UBsU+U2kVtlExaSVNI2v4CiXtSep1qnFifYrpxWZDwwP89o6qpKY1QeeCIVfP34OMLxEZ77OPl+dkEeryvKYdigbmEdrqcWurvVEpOVxAXJqTkQPRJKigHkIAoOcMzBdHfpSGhCpWmNUOnWBx82CH7aq3kwnTT1hOK+teZvDrjcJDjr1gYNBbEKpkZ+tDww4r1C4y8M6SpPv8www3h+5HdAzOR675tZb08/gLKsNDhs+8Rrt1qI1rPbKAwCeY7IWhRfsKPNohh/heMeWImS8EWr9etGwnm8mEQnMEACm5hbZw8Rr3soUWvW9A3YaOu7UoDvqnQqcdxzUIbtcBtd6wFBkQHftkZbgPLMNgJFuvTxdabQuipuxonRHXyKnKfYzwBy23g2oyaAizyL6gHe7tVY2NwJG0iHj8uLwBql97F+oy2LPL6k12VhVAxx/hMs3qQqblY5ATflbgckWgdHj21iU8Hh7BobGWT8dlRYzilBygVGRHoyUmy500gKcfzc7DI2HiGJJpOWjPkCdoWGXG8WgjACGnFsmWg3NtnY3ToiZBWaa6bA4tVVSun+y/3Fvxb1/2sCUPx3je63nWHs7YAZfUmpgmhVgUst6HdnFt4N70nZPF9FAOKFhAoyOJGObYPHryEhj+VdTHbd2qgQHH9GgG3HvSjOTOk/APKwCww2ZklRnc+DedMsC9HVg1jNXclWoVonek9m4/fxplBhqxIl+1k0SNY9kcf56LDAUHM7CwEw5soBRexIYfWrUgAbGHTqOixsCxmSsqNb1OY1dzDQ+Zl+zJAy9Fx18KUfARMKUAWC20xvQyHwsQXULkaSyuWGVySowq3hiDqSUvZ083RT3oJ+PdnZM3lrRpmEFmDG/CTDHADB6S/JvJmcg2VpvVVVG6d2ZKQNi5OCK9rIljTYwkNhnOg+ylV5Li3YxfwQYrfbCtCU20EYRRtLy63wNMBTfg9SG4Zmybn78QGLazwJmE5HaD89kMdMP2gOGO6JXupn8sJIIPi6VZX8cGFZ62wAwh0w6yas+c9qsZh2GJ7mioUXRP2zMn6lrYWC4u67VeVDFN9KDci3pqQY67MTASGa7OBXE9TkxVxmYQ/AGyHxK7GJNiXfDzRJiIoBZz56qu9llRWCc3vRgOOys4QNrlQNL8wE/Bowyqye3koChuWXoPRldVwYAY7lOeM4JrejgAUMDiEtT3NLWOgB/0N3+1TTs7E0ErZjVqjUrJwuAoDttwsBsZ4DhVCMam8AK8M0SYm4DDBvWM8nkDjB+w7I1WdneEBjX0yvJsUOo8y0CE/ZXyoCznfLZY0QKO/ej4pZZwKgeol5yg/j0aL/DB2eQ9E/l33eAsdxQG6mzeFjzw/j1WCSbMD90d6OmBavAxBQvjw0Z1qFm0D4widfgbh2Yyuk9Y/N2NTCtu40erdBAAJjgM8luY+2cbfuCkvdptnE2OMAELEDxkhh7PcPUUSt7zwWG47PaSpwCk02Aqb2SORyYhMBkuxvZ1jHAjDEBqSLcPpzDQPOKyCow7OS0eXk/MLU7Mzzj0bJ1INSRak/JMjComGZm/poHzOTONazy2k6ajJp2q3HoHjC1M4sqApgWK9icNsM0JPTGwKy5YR4iypLmgfm5CMxaaXRtgGFaMtN+hnjZvA+YRkYJH6dyBF5KMzVfOjS8xQaG4NjKLAgBpuHBslNgSIOxB4ak/B/Sd1TBgURbLQGri5CDwNg5qpjNhvV09hfjHgrAvNyocOA2wDyo+WkzwJyL98qv2khlBUyW2VUDccCw/dx6A068ZBRLwlDafh4BDA0fF2BSG5hQApXMyUtlLhMfqJZSDKDWSBlgantTigCmE6u8dcLrPMHw8yRMzIQZjj0HC1YWgVn1KPnA7D8AjO7a3sm8G2/eiFHIxEoa14GhIkapAjLApCFgRnfqWUcHT02DMGPfBIChHSVJ3dz8JWB4MKAxVDAKA/jfrtAkBpg2Pqtm6ocpIbw0C0xEPb7Revf7gBITIwHZ+KVKZhkWr6sGAoH4kQbhHawm+bmsblNr7411+9GzIoVjFjDs9x0n+g9OBoVLlpGLLQ4voa/DdJ0QMNx0P50HJnO3pB0n3OE3qHEQFL4e+vzh1sDs321WG0/MRI1hYGZs42FX5hF1U3NW0nXAYJ0RlxntYAoNFT8eQxqUAoaG2ZkDaoFQC5D0JwsYkRsOMEUQGPa0ZZ6zsuVMLo5Lw4pLSwPnzlJaeMSWJNkNZnylOGLm8gc/Asz+Q8CMOXfjCAEztvmMJRZjsrf8zJlRKfvkfcCw6wNm4BzVdLVjUL5hZpXMNOPchkGKJSlezVWu2tGmRolzmpsCpp9mNulR81N7nQutt5SPycFHJ9uv0bHvwQdmmFhJNKaa6pJo1uZONQUYbtY70gATnAAQuyWNkkC38YmB9IXxX3PAxEQ4tGXBhojbsPMaYMi8Go667/TxKRz2r1Ve7CRgjWVIY/MLV9cpPxNAdPcGISDzgUFl+rCd1K80/RO9He+GAcZu3cAz1vyaPfmaST7MoKaP6smNadwiXg/M3urNrY8y6rsaa2ywYzYvABPV0JCaNui0aLcncJqmKyl7DjD2AZPR5vrTgFk9nXOHLhuqW0MbHYGpJ4VGWp2Q8mu/LolVG6hN8cajk9ACXywWudCO5wJDei8WQmXD+pZEOt/gjHSkh+p2GTEuMHs1gMIcZVwHI/HmBoGB7wi1FBmKqKC76QtDW8P13Rvgzj4d3eMNs4rmfldj5tw53aqPtE/g5MbMc/ehpXR51tEq0koyt2OHjoInAddy/wSnZAuf6qW8sFfLk/WOXjCMWhvBpXg3oHXm8HHQPb9dBtXYOsBkiROkzeOaw5hp6bPAFEETqY7sPVVBvijz62ZPxAEDXl2qVtetpHio+HxbGhz5vFOeEpq5iLP7pKqgwRZRPgtO36hwFymexljsAjVluby/JgcRpkK472nCJ7Q+5mdQ7XRqaGhe4cMtujcIMHvVI35SERylxISBCTWP2icRJpKq9ucWbmjcumdKYzw5eMO7vzrrWBnB1za5fqvd5K6pVb+5bjIysuHzqvYV3JJunI6NxJ5zwemAJTv0se57OtlROuI1/qPU0WUFWgLiDCHZIcob5/Q6wNhzPd9X3+QBU8wDM1zRE7Ftf7LXonVLceN63KkRjHowXr3aKa2Vr2vtLpi1ebUOfqa2xuQF+hvDVeQzNYi1HuY3U6dIJwwOAZyZAdjoQZLjzbtoWsDsk8AU6auaK0YD42/xSx3ujKyrOTBu2+2/t0/viF/+ML7jc6E/xkjs8SYrTKOn6nG8fV2SuGHFKRYXOprZk6ZJd/PARNjUQUnAcc7U2vPujZ0f/kRjZwXMuz2CbRkeVeIDI0C9vdfUk8RFk+N5B+aTgSnfA8w4mVcRKKFEgfU4A4y/I9VtG9l3vKvspKI7MA9/dJpJFDDSi91Vv+vpvrMAzOBXOmNTryj9zAfmPs3kHw8Mjos44xglZ4XtVojsAdxrYB4n6TJuE2xIKSATMKbeStqEmCy0OzB/FBiuZYVDW6G+P4abl9PQUNsdMVoxaZ2I4AFjiCkcfxNKpz25gMaJTTFaB/kYzlrpTac72/34bGCw3FUb8eYw5vyoCukh4lQ67ar9aeYLwGxcNhrKpXadQMr74lxFk9uOmDQZbljTdz/e0+8D+nycybF5hsMOKWlfuqWQOKkPoxkeuZ8FRo81d4c7UNdTDCdbdbmtmghiLgNr4OzgQJregXn4E3OrnfnQUO5KhxWw3uBk6WlXeOq9MNrTI3iv2NvAlB4woVGNELzb0wiIvSVjGj21Q10Y/8OJDAy3qwG9H+8EZjJY0c1AdrLnUOMxwDy+FxjYFdHJvGdiGqfCP1D8ZgNTdXdgPhsYCiat4KI9ZNRuzW1t5kSl1oHZbHxgME0MkaBY1v+oV3IZV8uVJUFk7sD8EWDyajM/f96vIPIattjKaxiYx3VgIDx01CUBSo0ZDTB+Kq8FzN0N8ydcvUvAGGr4WSZ7JrXSUYzeS2HMdwCDac57C5hKjbnauBp0EJjfZlWHPc9W/HrRM/1vDjr/e+n80mxx/ILAgCa5DowaCssjwGSmeWb1G1oApnSA2TjAYM6qaru5Z9u6sYDZLwATlw0jOQMzSQ2QixJaWEhL+WuaaUJNNHqecFJ23cw8RUxv6ftfv/rQKXQqix4F+ds66v6uIz+vAGPy/8kvr9Ji91TjqfMhxvCWlK8BQy3zHWDO0sc3Apg4I4kyl/4Kp3x3/a9+uqzU6HmSyybDFHme404mzgRw6XdPr8fL5Xh8+hV0RNNbYAbTIDMZv9i2io6YRWIMMKPUmVvHXllKISspCQMDJrLu74cCzgCDx6aygUkWgYlTYbr+9fgayo0EMH69XgL1sv/9C9oGvXrZt1S5bLcio2RKV8jQpBRItYUqFjywNGES7+DCS3Ukw67Pv5Tm3j5GAkMD4mxgSCBAJQkPM0Vg0quBgW9PHGBkvNcEmPfX8bZ/vV62nJU/rRB4/V/svp77n3j58Z8/LrvcFzs02lH//nTiOSSmLjTtDQ8sfnryhUwjPcihK+qRJ32ik+sLbUsQnTmtAsPqrZrRYwGDWiqbNQxMOguMdcLN5qxWmkJDDjA8AO6GwDT9RYZ0TsaTd6+XHz9UBzJLJP26ADBb7wMt92Xnmh+qWTh4Nf7Ay8szjvdDgdazqLl49ZWNjNc6ckb6wHVm5RciZiRglg1rasQCadhg0ExKfERLHTmMnJqKlX0SAobNcQVM/Xiiikbpy0AyuijdWRT7JIxLrM4rwARaBFGREfSZHNy0vbZ/2SIwXscP7APCXdm5pKCgBqqWKwi7WqEIurygXtTA1kONWY/2Zgi8EFI7HqNW8i53286ov/v4+RgFDNafUHtq/xARw1ZSKpMGTN3kODYGGF80kF+HwkjZBBg7sWYOmDYSGB7r2fkCBhYUZAag5JZ1/HrG7pMwB9YRYDy9Dya7lbmqYID6slSb9jURRT2cc+yMBw3PSZrYxHAjcJRLOeejN2qywRfyQLa5u2OEXXcD9vHrQ8BId4lWymVtV/4EGFFhdOyxlT3ONH/JJOtvqX/mlUYSNXnXA7QcDYZG2aSuKKm7l4xGu6ZuWzwChnpp1OxIAYUltfpFgYL3fDiktve55v3nqCYQj7mcw34LlcIW/deJoo4/zwvAbKRwlkeyVsVR6S68vmmmnHdUAwIHhC21RJgCA4M6qJ6ytqct2UbSXjDAQsEVXiLzM6makEYL+QWLQJKUuXtg0AwtfwSOAGM2D5rhqps2qLE5lTsGlWWMHt1WcOPm1rmMIc1u1o/j0zIc5pXeghILStpzeyqqczYJPfezpjyaRzOBLQBMgYl6uT1hFRA8SmTg7e0N0exlhyvXZExkYEAD42kxGJLIqJOG83cqhoVmYkjMzi26H7w/ESOZNPlupHN3106kGGxuVlvM1BOMWCl5y6mMn2NYz4sYHB3ciEsce470XLKqjsopxYRpp3Z3j0JmK6hZFDz8xneqVVyQyjXdvRpM3ObUAj3QetOKS0QDk021GOqLSPMVB3eqGZU3VyQLvBcQGBsIGnKVsc7MfUkmuyQNqRY7TIZY+vGMurvpVMY/Gk6iNaaAx0ilUS2PYVZpTWesYPX846PVcUoBIwRtqrIN1QMKhaU03VaTGlDIbOa03ri6agNMtvUGJEqTXR8Y+vPAvZoPqb2JBYDBHmFbtqakv9xkZ6F24VvuyYlnCM03rs14ry8UHUiCGq+M87N4oEJS3HnO5SOkc05jcFB8bwNDAClggn4TLAbuq4nwkZ6AM8SEnubldh8kYhr3z8mw8YBBvHAUBXldnM5Ns8AQhgRDspvU1aGeK0w98CDub5DzJWmaQWACtbPgWfmJCZSPeRsKnDnAQBdNbN6wWWxn1VLVQKBsXGdTTICZH0U+A8w+wSYvr0ZioCTZ46A3FxgSMDANizsZ2RIjAAy3gkEaeDx6qNNTW75k22d8gRqSQdh//A45McUcMKcAMKinnFF9/dn+a5T+fq1Uq4//ah/1lgQxABrhp4EJtZ6g01Xcl2IMA7MPAVNEGhaqKWJx1Nqn+iuO4hscYGpoBMYt7Kjboc0HA1NYu2qjWiTCUELZkZpQ483nLXWxBHlE8a+H71D+GFZ7JamOK7trhcZP2JCwZQvuSZPqArCTzlrp3ZARTWm5SuntJhUJOKzlVGDeMCgxVNui+yzglkS5eJP4QBov20mHgbG/FSgTOj4ATzt14yHvm1lnGsl4IRV1pK7c1vQfan6HmMr9AN2LWk9R33e2kYKXlAMwCN5IBRrFdwBGmn4EgTHdR7sul1YtZ1xgXGHUekHU8KGz/E9mxiPlbhsXIAHUU0qJOnpy3fD0hVNVagMev0zawewDHVdxdkikYcFTzOFngL2i1V5s+JW99jhb0QYGxQGEKfWomtQq3mZgwEmrPL3o1s+kxTipMOku1BoAgUWUagamb75PSX7ASNqwkLD6j0omv9cKTxUbYLnBxuJl4tQJHRu7t97O+rKi8OpW9rqfZmTkUc3Jw8Fp2EwuE8saR1vhXtJ0DjC47oO8ZcxZxLQOMOlQqEbe6JAauB2rVnDmgQHXBAPTfqPqpIl88f+5NChn0nN1KUeYzzd7Lr9IW1LBM84Ppcyt6AoTAaZpSdRwQxk0dlHa1GQND2qIPU77TBQ+I49EqwxM0vndmnUA8qYjnWYFGNSj2+YbATOafkAeMIEpRUnUsVmtRFg5zOKEgIkWMBoY2BJQmelbtU0hOzQ/RANTY7siM0sERUqicx8UMCldDjW2NBmqC8DkHjDNNymAnBhKs8v4XlquIia1n2YTmlTAxAsYHhKKukuNAxsvvxqexJftaeiUAwwyQUMJauoxT0249Z7U8GwJafacULdvTcg8MDTEDbzBDekw6XcBRrtj3yMLonFZ3IcWDiuWTchm2RW9rTUwvDkgJqjOiKxxgMlxoDKacpjs3XMnbe2KYWBkkiO/lmirexpocvrwZqL0Rg14+iq+GHuExLuB2UQdiavLRAFj85JeIWAYGFJMMHEBNV0IMx/F24JbUqKA4ZHtnOB9PA7FkNhQNHouMHYFKKn/s45nN+ULh7JD3Q4yHnClgPkm/Sba1QwUafvyYV7eJWEyDQzuS9cUJBlgHnAngjXO0Z3LKbs2MDKBnvYcqaVJeShEbYBBPwzODsX0nxTbNzcqj+E5ODRkJG8wRR8xkPA9PL2Tvgyz28Js8lssMe+TWyaDM5GBrVckqCkrhZIvBwosYjkee2QImKJq7Mkhtr6dmphV47p+awoSZfJiTcCkUxp4nMUFSeL4ZMi5N35tNWYemA9uSO/VidSOpLjxJsTGA4OJ/zi/HOPU7GRjYFhMtJyzpVpo07g0jkE0yg+TJfZsrV2mUyZAkDwftgEaWMAMWl8KxJtG6tf2JdWYsljdkf4ALxYwKuv3GkvDAuahASTA8wbjoo+80DYwDU1TRs8hOaN1iraZUkLAjE6qy/ZFzbAeQmPHnYlcHNGeQAWZXLu+a76s4psGp1l9VNf9gNFlKq+Fl+sqqh1g+p2c8K03c1zlxU7ZSKjVYtAMs3YT7fFXwFjD2F4AmOc+V/MWaU5WM3rJDZmufBI7y4vZyyV0X1fxdYqLbmMZfcRI94DBHuJXyW8bGNyTKOv8aGaVK2Dwf3k0pK6Qp3xblXjXiB/PS/FW49lyGq6IIxRqe1AEzdkTocI5EH4aJ8omdOF8XVNJnJnRxKyg8jFafGCu5kXy3FTQEbYdGpUo9kxtYkkkQTzphXoKZm3ntU6R6lrX/tqKLa3H55ksDcWLNp5kriwQo9MUayl3+qLAKBkTj8tvlS0TQ2l/3JXX1q7bEoYG7m23ZvB326v0BnxFqcLm6DCukFKG5WRLgo/gnnRkLZaHoW15umhDGxo2Msmo1q02rUZVCIomhXJdPvzl5cs6gCVbX4ySP6XmBgISeEFYHHV1r4OmT3E+WmNVO251cm8jNR41j2ScOPdpSjpZxWAHeQNl0ezJzJ9arAnY4kA1GUdaYRXX1rHpMFWNYgrDjtt9/MJ62nTY9V+3o3nNxKQxQaPPoUU7RorqPdN/qPJRp9rVRICewSfiJ8c+A5NKJNd2btjv0o0eTpmaqELEyIxOOIZhzz4A26arZYRj+szW+/OF3tI3X9ibR2Ngi4+rusmNj+I94kVn3KlqWCo7OurGDC2a0rCkEC0YntPnaRtXYuLyC3YdOY+t40A1f2aAAWJobDnTzV1Bjm7Pc3oed4M9TDK7fP3msVTDWCzGpjefzIsUQL3nOQRT5+Xll5U4t3symit4d2k4HkqYl5dAq5YWWsgcd6Lk4GzRxq23Ptr9ZWh8HtbASQ+ZY7GbZDHX+j0kaI7DF/XBTISMQuYP2NGT78PkzfzdzlCar9fYHcWcf5U0Mg/r5vqQwxVL7dioaahdVTuZJ2ltY2OD5XfYXgqPndUQ2x3415MbGfpAQOi7a75DY0dBpnjXvnRTWDB3GOtrP9AKDurvnKJqu98d1ua1Zs7fzPw/Ne6x+29P2WAYR3cwSykN7GZnkdKUx5Ib5TXfpQ8oxmOJmZsrI9G+Y8oVrs5UAPWPvU21v+LUIBPCQ02zxAK30Wy/VddYnIvEzHw2NMTKSaai5u3X6036sD6K9FsemPYhhdT29IHftPfomoJTJQ0jcIpXe59v88XEDHXx8EaLnJwqkY+xsylM7wYZWkItQaia8k7Ll4SGK/B5jFJnVaCF8PFIcotHQqVJ3OSDK9hkLBKO9brf9m8ibyju3+hqSGt4fMk9svu+ijmsAsiOKGmsCu378f20G3O0iqJGug7FHqppf13fMbnvYsvH/Q7dj/vxrY//B67ARsB6y+sHAAAAAElFTkSuQmCC';

/* ====================================================================== */

/* Création d'un document Word (.docx) : textes, titres, listes et tableaux. */

/** Morceau de texte. size est en points. */
function wRun(text, color = '', bold = false, size = 0) {
  return `<w:r><w:rPr>${bold ? '<w:b/>' : ''}${color ? `<w:color w:val="${color}"/>` : ''}${size ? `<w:sz w:val="${size * 2}"/>` : ''}</w:rPr><w:t xml:space="preserve">${xml(text)}</w:t></w:r>`;
}

/** Paragraphe. style : Normal, Title, Subtitle, Heading1, Heading2, ListBullet ou Note. Accepte un texte ou des wRun(). */
function wP(text, style = 'Normal', props = '') {
  return `<w:p><w:pPr><w:pStyle w:val="${style}"/>${props}</w:pPr>${text.startsWith('<w:r>') ? text : wRun(text)}</w:p>`;
}

/** Hausse en vert, baisse en rouge. Les signes ▲ et ▼ restent lisibles sans la couleur. */
function wTrend(text, gap) {
  return gap === 0
    ? text
    : wRun(`${gap > 0 ? '▲' : '▼'}\u00A0\u00A0${text}`, gap > 0 ? '1E6B3A' : 'A32D28', true);
}

/**
 * Tableau. widths : largeur de chaque colonne en centimètres. right : numéros des colonnes alignées à droite.
 * Un tableau court n'est jamais coupé entre deux pages. La ligne des titres est répétée sur la page suivante.
 */
function wTable(head, rows, widths, right = [], total = false) {
  const dxa = (cm) => Math.floor(cm * 567);
  const row = (cells, fill, color, bold, props, keep) =>
    `<w:tr><w:trPr><w:cantSplit/>${props}</w:trPr>${cells
      .map(
        (c, i) =>
          `<w:tc><w:tcPr><w:tcW w:w="${dxa(widths[i])}" w:type="dxa"/>${fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : ''}<w:vAlign w:val="center"/></w:tcPr>` +
          wP(
            c.startsWith('<w:r>') ? c : wRun(c, color, bold),
            'Cellule',
            (keep ? '<w:keepNext/>' : '') + (right.includes(i) ? '<w:jc w:val="right"/>' : '')
          ) +
          '</w:tc>'
      )
      .join('')}</w:tr>`;
  const lines = rows
    .map((cells, k) => {
      const end = total && k === rows.length - 1;
      return row(
        cells,
        end ? 'D9EEFC' : k % 2 ? 'F3FAFE' : '',
        '123F5F',
        end,
        '',
        k < rows.length - 1 && rows.length < 14
      );
    })
    .join('');
  const borders = ['top', 'bottom', 'insideH']
    .map((side) => `<w:${side} w:val="single" w:sz="4" w:space="0" w:color="C9E3F4"/>`)
    .join('');
  return (
    `<w:tbl><w:tblPr><w:tblW w:w="${dxa(somme(widths))}" w:type="dxa"/><w:tblBorders>${borders}</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar></w:tblPr>` +
    `<w:tblGrid>${widths.map((w) => `<w:gridCol w:w="${dxa(w)}"/>`).join('')}</w:tblGrid>${row(head, '123F5F', 'FFFFFF', true, '<w:tblHeader/>', true)}${lines}</w:tbl>${wP('', 'Espace')}`
  );
}

/** Logo du site, placé en haut du document. cm : hauteur. L'image est plus haut dans ce fichier. */
function wLogo(cm) {
  const cy = Math.round(cm * 360000),
    cx = Math.round((cy * 784) / 228);
  return `<w:p><w:pPr><w:pStyle w:val="Normal"/></w:pPr><w:r><w:drawing><wp:inline><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Logo" descr="Logo SOS Villages d’Enfants Maroc"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rIdLogo"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>`;
}

/** Styles du document : nom interne, nom affiché, réglages du paragraphe, réglages du texte. */
function wStyles(ns) {
  const style = (id, label, p, r) =>
    `<w:style w:type="paragraph" w:styleId="${id}"${id === 'Normal' ? ' w:default="1"' : ''}><w:name w:val="${label}"/>${id === 'Normal' ? '' : '<w:basedOn w:val="Normal"/>'}<w:qFormat/><w:pPr>${p}</w:pPr><w:rPr>${r}</w:rPr></w:style>`;
  const space = (before, after) => `<w:spacing w:before="${before}" w:after="${after}"/>`;
  return (
    `${XML}<w:styles ${ns}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:color w:val="123F5F"/><w:sz w:val="22"/><w:lang w:val="fr-FR"/></w:rPr></w:rPrDefault></w:docDefaults>` +
    style('Normal', 'Normal', '<w:spacing w:before="0" w:after="120" w:line="271" w:lineRule="auto"/>', '') +
    style('Title', 'Title', space(120, 40), '<w:b/><w:color w:val="168BD2"/><w:sz w:val="48"/>') +
    style(
      'Subtitle',
      'Subtitle',
      '<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="8" w:color="168BD2"/></w:pBdr>' + space(0, 200),
      '<w:color w:val="3F6480"/><w:sz w:val="22"/>'
    ) +
    style(
      'Heading1',
      'heading 1',
      '<w:keepNext/>' + space(320, 120) + '<w:outlineLvl w:val="0"/>',
      '<w:b/><w:color w:val="123F5F"/><w:sz w:val="30"/>'
    ) +
    style(
      'Heading2',
      'heading 2',
      '<w:keepNext/>' + space(200, 80) + '<w:outlineLvl w:val="1"/>',
      '<w:b/><w:color w:val="168BD2"/><w:sz w:val="24"/>'
    ) +
    style(
      'ListBullet',
      'List Bullet',
      '<w:numPr><w:ilvl w:val="0"/><w:numId w:val="1"/></w:numPr>' + space(0, 80),
      ''
    ) +
    style('Note', 'Note', space(0, 120), '<w:color w:val="3F6480"/><w:sz w:val="19"/>') +
    style('Cellule', 'Cellule', space(60, 60), '<w:sz w:val="20"/>') +
    style('Espace', 'Espace', '<w:spacing w:before="0" w:after="0" w:line="160" w:lineRule="exact"/>', '') +
    '</w:styles>'
  );
}

/** Assemble le document (format A4) et le télécharge. footer : texte en bas de chaque page. */
function word(name, body, footer) {
  const start = 'http://schemas.openxmlformats.org/';
  const ns = `xmlns:w="${start}wordprocessingml/2006/main" xmlns:r="${OFFICE}" xmlns:wp="${start}drawingml/2006/wordprocessingDrawing" xmlns:a="${start}drawingml/2006/main" xmlns:pic="${start}drawingml/2006/picture"`;
  const field = (f) =>
    `<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ${f} </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>`;
  return telecharger(name + '.docx', 'wordprocessingml.document', {
    '[Content_Types].xml': officeTypes({
      'word/document.xml': 'wordprocessingml.document.main',
      'word/styles.xml': 'wordprocessingml.styles',
      'word/numbering.xml': 'wordprocessingml.numbering',
      'word/footer1.xml': 'wordprocessingml.footer'
    }),
    '_rels/.rels': officeRels({ rId1: ['officeDocument', 'word/document.xml'] }),
    'word/_rels/document.xml.rels': officeRels({
      rIdStyles: ['styles', 'styles.xml'],
      rIdListe: ['numbering', 'numbering.xml'],
      rIdPied: ['footer', 'footer1.xml'],
      rIdLogo: ['image', 'media/logo.png']
    }),
    'word/document.xml': `${XML}<w:document ${ns}><w:body>${body}<w:sectPr><w:footerReference w:type="default" r:id="rIdPied"/><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`,
    'word/styles.xml': wStyles(ns),
    'word/numbering.xml': `${XML}<w:numbering ${ns}><w:abstractNum w:abstractNumId="0"><w:lvl w:ilvl="0"><w:numFmt w:val="bullet"/><w:lvlText w:val="•"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="454" w:hanging="284"/></w:pPr><w:rPr><w:color w:val="168BD2"/></w:rPr></w:lvl></w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>`,
    'word/footer1.xml': `${XML}<w:ftr ${ns}><w:p><w:pPr><w:pStyle w:val="Note"/><w:tabs><w:tab w:val="right" w:pos="9638"/></w:tabs></w:pPr><w:r><w:t>${xml(footer)}</w:t></w:r><w:r><w:tab/><w:t xml:space="preserve">Page </w:t></w:r>${field('PAGE')}<w:r><w:t xml:space="preserve"> / </w:t></w:r>${field('NUMPAGES')}</w:p></w:ftr>`,
    'word/media/logo.png': Uint8Array.from(atob(LOGO_PNG), (c) => c.charCodeAt(0))
  });
}

/* ====================================================================== */

/* Contenu des fichiers Word et Excel : rapport d'un mois ou d'une année, liste des dons, liste des donateurs. */

/** Chiffres des dons faits entre deux dates (to exclu). */
function bilan(from, to) {
  const dons = donsEntre(from, to),
    by = (status) => dons.filter((d) => d.status === status);
  const ok = by('accepte'),
    waiting = by('en_attente'),
    amount = somme(ok.map((d) => d.amount));
  return {
    received: dons.length,
    accepted: ok.length,
    pending: waiting.length,
    refused: by('refuse').length,
    amount,
    average: ok.length ? Math.round(amount / ok.length) : 0,
    donors: db().users.filter((u) => estClient(u) && u.created_at >= from && u.created_at < to).length,
    // Par type de don : montant accepté, nombre de dons acceptés, montant en attente
    types: regrouper(
      ok,
      (d) => d.category,
      (d) => d.amount
    ),
    counts: regrouper(ok, (d) => d.category),
    waits: regrouper(
      waiting,
      (d) => d.category,
      (d) => d.amount
    )
  };
}

/**
 * Prépare le rapport. m = 0 : toute l'année. La période est comparée à la précédente. Le repère sert à trouver
 * ce qui manque : moyenne des trois mois précédents pour un mois, année précédente pour une année.
 */
function rapport(y, m) {
  const start = m || 1,
    step = m ? 1 : 12;
  const from = premierJour(y, start),
    to = premierJour(y, start, step),
    was = premierJour(y, start, -step);
  const name = (d) => (m ? `${MOIS[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}` : 'Année ' + d.slice(0, 4));
  const now = bilan(from, to),
    before = bilan(was, from);
  const ref = m ? bilan(premierJour(y, start, -3), from).types : before.types;
  const types = Object.values(cats())
    .map((c) => {
      const v = now.types[c.code] || 0,
        old = before.types[c.code] || 0,
        usual = Math.round((ref[c.code] || 0) / (m ? 3 : 1));
      // Type masqué et sans aucun don : inutile dans le rapport
      if (!c.active && !v && !old && !usual) return null;
      return {
        name: c.name,
        now: v,
        was: old,
        count: now.counts[c.code] || 0,
        usual,
        missing: Math.max(0, usual - v),
        wait: now.waits[c.code] || 0
      };
    })
    .filter(Boolean);
  // Indicateurs : clé, nom, type, et sens (true : une hausse est une bonne nouvelle)
  const lines = [
    ['amount', 'Montant collecté', 'money', true],
    ['received', 'Dons reçus', 'int', true],
    ['accepted', 'Dons acceptés', 'int', true],
    ['average', 'Don moyen', 'money', true],
    ['donors', 'Nouveaux donateurs', 'int', true],
    ['pending', 'Dons en attente', 'int', false],
    ['refused', 'Dons refusés', 'int', false]
  ].map(([key, label, type, good]) => ({ label, was: before[key], now: now[key], type, good }));
  const dons = donsEntre(from, to),
    accepted = dons.filter((d) => d.status === 'accepte');
  const week = dateTexte(new Date(Date.now() - 7 * 86400000));
  return {
    month: m > 0,
    year: y,
    from,
    to,
    name: name(from),
    before: name(was),
    now,
    was: before,
    types,
    lines,
    file: 'rapport-' + (m ? from.slice(0, 7) : y),
    usual: m ? 'Moyenne des 3 mois précédents' : 'Année précédente',
    open: to > aujourdhui(),
    biggest: accepted.reduce((big, d) => (!big || d.amount > big.amount ? d : big), null),
    top: meilleurs(accepted),
    // Dons de la période qui attendent une réponse depuis plus de 7 jours
    late: dons.filter((d) => d.status === 'en_attente' && d.created_at < week).length,
    waiting: somme(types.map((x) => x.wait))
  };
}

/** Évolution en texte : « 12 % », ou « nouveau » s'il n'y avait rien avant. */
function evolution(now, was) {
  if (!was) return now ? 'nouveau' : '0 %';
  return n(Math.abs((now / was - 1) * 100)) + ' %';
}

/** « 1 don », « 2,450 dons » */
function nombre(v, one, many) {
  return `${n(v)} ${v > 1 ? many : one}`;
}

/** Rapport Word d'une période. */
function rapportWord(y, m, author) {
  const r = rapport(y, m),
    { now, was } = r,
    today = fdate(aujourdhui());
  const show = (v, type) => (type === 'money' ? dh(v) : n(v));
  const gap = (a, b, type) => (a > b ? '+' : a < b ? '−' : '') + show(Math.abs(a - b), type);
  const list = (text) => wP(text, 'ListBullet');
  const diff = (x) => x.now - x.was;
  const up = r.types.filter((x) => diff(x) > 0).sort((a, b) => diff(b) - diff(a));
  const down = r.types.filter((x) => diff(x) < 0).sort((a, b) => diff(a) - diff(b));
  // Le manque le plus important, par rapport au niveau habituel, passe en premier.
  const missing = r.types
    .filter((x) => x.missing > 0)
    .sort((a, b) => b.missing / b.usual - a.missing / a.usual);
  // Aucun don avant cette période : rien ne permet de calculer un manque.
  const known = somme(r.types.map((x) => x.usual)) > 0;
  const big = r.biggest,
    h = [];

  h.push(
    wLogo(1.6),
    wP(r.month ? 'Rapport mensuel des dons' : 'Rapport annuel des dons', 'Title'),
    wP(wRun(r.name, '123F5F', true, 14) + wRun(`   Établi le ${today} par ${author}`, '3F6480'), 'Subtitle')
  );

  // ----- 1. Résumé -----
  h.push(
    wP('1. L’essentiel', 'Heading1'),
    list(
      wRun(dh(now.amount), '168BD2', true) +
        wRun(
          ` collectés grâce à ${nombre(now.accepted, 'don accepté', 'dons acceptés')}. ${r.before} : ${dh(was.amount)}.`
        )
    )
  );
  if (up.length) h.push(list(`Plus forte hausse : ${up[0].name} (+${dh(diff(up[0]))}).`));
  if (down.length) h.push(list(`Plus forte baisse : ${down[0].name} (−${dh(-diff(down[0]))}).`));
  if (known)
    h.push(
      list(
        missing.length
          ? `Sous le niveau habituel : ${missing.map((x) => x.name).join(', ')}.`
          : 'Aucun type de don n’est sous son niveau habituel.'
      )
    );
  if (now.pending)
    h.push(
      list(`${nombre(now.pending, 'don attend', 'dons attendent')} une réponse, pour ${dh(r.waiting)}.`)
    );
  // Un don très élevé change toute la comparaison : le rapport le signale et donne le total sans lui.
  if (big && now.accepted > 1 && big.amount > now.amount / 2)
    h.push(
      list(
        wRun('Attention : ', 'A32D28', true) +
          wRun(
            `le don DON-${big.id} (${dh(big.amount)}) représente plus de la moitié du total. Sans lui, le montant collecté est de ${dh(now.amount - big.amount)}.`
          )
      )
    );
  if (r.open)
    h.push(
      wP(
        `${r.month ? 'Ce mois n’est pas terminé' : 'Cette année n’est pas terminée'} : les chiffres s’arrêtent au ${today}.`,
        'Note'
      )
    );

  // ----- 2. Indicateurs -----
  const widths = [4.4, 3.2, 3.2, 3.4, 2.8],
    right = [1, 2, 3, 4];
  h.push(
    wP('2. Les chiffres comparés', 'Heading1'),
    wTable(
      ['Indicateur', r.before, r.name, 'Écart', 'Évolution'],
      r.lines.map((x) => {
        const pct = evolution(x.now, x.was);
        const plain = diff(x) ? `${diff(x) > 0 ? '▲' : '▼'}\u00A0\u00A0${pct}` : pct;
        return [
          x.label,
          show(x.was, x.type),
          wRun(show(x.now, x.type), '123F5F', true),
          gap(x.now, x.was, x.type),
          x.good ? wTrend(pct, diff(x)) : plain
        ];
      }),
      widths,
      right
    )
  );

  // ----- 3. Hausses et baisses -----
  h.push(wP('3. Ce qui a augmenté et ce qui a diminué', 'Heading1'));
  for (const [title, types, none] of [
    ['Ce qui a augmenté', up, 'Aucun type de don n’a augmenté.'],
    ['Ce qui a diminué', down, 'Aucun type de don n’a diminué.']
  ]) {
    h.push(
      wP(title, 'Heading2'),
      types.length
        ? wTable(
            ['Type de don', r.before, r.name, 'Écart', 'Évolution'],
            types.map((x) => [
              x.name,
              dh(x.was),
              dh(x.now),
              gap(x.now, x.was, 'money'),
              wTrend(evolution(x.now, x.was), diff(x))
            ]),
            widths,
            right
          )
        : wP(none)
    );
  }

  // ----- 4. Répartition -----
  // Part du total ; un petit montant donne « < 1 % », jamais « 0 % ».
  const part = (v) => (!v ? '0 %' : v / now.amount < 0.01 ? '< 1 %' : n((v / now.amount) * 100) + ' %');
  const bar = (v) =>
    v ? wRun('█'.repeat(Math.max(1, Math.round((v / now.amount) * 16))), '168BD2', false, 9) : '';
  h.push(
    wP('4. Répartition par type de don', 'Heading1'),
    wTable(
      ['Type de don', 'Dons acceptés', 'Montant', 'Part', 'Graphique'],
      [
        ...[...r.types]
          .sort((a, b) => b.now - a.now)
          .map((x) => [x.name, n(x.count), dh(x.now), part(x.now), bar(x.now)]),
        ['Total', n(now.accepted), dh(now.amount), '', '']
      ],
      [4.4, 2.8, 3.4, 1.8, 4.6],
      [1, 2, 3],
      true
    )
  );
  // Rapport annuel : une ligne par mois
  if (!r.month) {
    const d = chartData(y);
    h.push(
      wP('Mois par mois', 'Heading2'),
      wTable(
        ['Mois', 'Dons reçus', `Collecté en ${y - 1}`, `Collecté en ${y}`, 'Nouveaux donateurs'],
        [
          ...MOIS.map((name, i) => [
            name,
            n(d.count[i]),
            dh(d.amountPrev[i]),
            dh(d.amount[i]),
            n(d.newDonors[i])
          ]),
          ['Total', n(somme(d.count)), dh(somme(d.amountPrev)), dh(somme(d.amount)), n(somme(d.newDonors))]
        ],
        [3.4, 2.8, 3.8, 3.8, 3.2],
        [1, 2, 3, 4],
        true
      )
    );
  }

  // ----- 5. Manques et besoins -----
  h.push(
    wP('5. Ce qui manque et ce dont nous avons besoin', 'Heading1'),
    wP('Ce qui manque par rapport au niveau habituel', 'Heading2')
  );
  if (missing.length)
    h.push(
      wTable(
        ['Type de don', r.usual, 'Reçu', 'Manque', 'En attente'],
        missing.map((x) => [x.name, dh(x.usual), dh(x.now), wRun(dh(x.missing), 'A32D28', true), dh(x.wait)]),
        [4.4, 3.8, 3, 3, 2.8],
        [1, 2, 3, 4]
      ),
      wP('« En attente » : montant qui peut réduire le manque si les dons sont acceptés.', 'Note')
    );
  else
    h.push(
      wP(
        known
          ? 'Aucun manque : chaque type de don atteint son niveau habituel.'
          : 'Pas de comparaison possible : le site ne contient aucun don accepté avant cette période.'
      )
    );
  const enough = r.types.filter((x) => x.now > 0 && !x.missing);
  if (known && enough.length)
    h.push(
      wP(
        wRun('Au niveau habituel ou au-dessus : ', '', true) +
          wRun(enough.map((x) => x.name).join(', ') + '.')
      )
    );
  h.push(
    wP('Besoins signalés par les villages', 'Heading2'),
    wP(
      'Le site connaît les dons reçus, mais pas les besoins réels des villages. L’équipe complète ce tableau.',
      'Note'
    ),
    wTable(
      ['Village', 'Besoin', 'Quantité ou montant', 'Date souhaitée'],
      ['Aït Ourir', 'Imzouren', 'Dar Bouazza', 'El Jadida', 'Agadir', 'Dakhla'].map((v) => [v, '', '', '']),
      [3.6, 6, 4, 3.4]
    )
  );

  // ----- 6. Donateurs -----
  h.push(
    wP('6. Donateurs les plus généreux', 'Heading1'),
    r.top.length
      ? wTable(
          ['Donateur', 'Dons acceptés', 'Montant'],
          r.top.map((x) => [x.name, n(x.c), dh(x.v)]),
          [9, 3.6, 4.4],
          [1, 2]
        )
      : wP('Aucun don accepté pendant cette période.')
  );

  // ----- 7. Actions -----
  h.push(wP('7. À faire', 'Heading1'));
  if (now.pending)
    h.push(
      list(
        `Répondre aux ${nombre(now.pending, 'don en attente', 'dons en attente')}${r.late ? `, dont ${n(r.late)} depuis plus de 7 jours` : ''}.`
      )
    );
  missing
    .slice(0, 3)
    .forEach((x) => h.push(list(`Chercher des donateurs pour « ${x.name} » : il manque ${dh(x.missing)}.`)));
  h.push(
    list(
      `Compléter les besoins des villages, puis fixer les priorités du prochain ${r.month ? 'mois' : 'exercice'}.`
    )
  );
  return word(r.file, h.join(''), 'SOS VILLAGES, rapport des dons : ' + r.name);
}

/** Ligne d'information sous le titre d'une feuille Excel. */
function excelInfo(text) {
  return `${text}  |  Fichier créé le ${fdate(aujourdhui())}`;
}

/** Feuille avec une liste de dons. */
function feuilleDons(title, dons) {
  const ok = dons.filter((d) => d.status === 'accepte');
  const users = new Map(db().users.map((u) => [u.id, u]));
  return {
    name: 'Dons',
    title,
    sub: excelInfo(
      `${nombre(dons.length, 'don', 'dons')}, dont ${dh(somme(ok.map((d) => d.amount)))} acceptés`
    ),
    widths: [14, 14, 30, 38, 24, 18, 15],
    filter: true,
    tables: [
      {
        head: ['Référence', 'Date', 'Donateur', 'Email', 'Type de don', 'Montant', 'Statut'],
        types: ['text', 'date', 'text', 'text', 'text', 'money', 'status'],
        rows: dons.map((d) => [
          'DON-' + d.id,
          d.created_at,
          users.get(d.user_id).name,
          users.get(d.user_id).email,
          cats()[d.category].name,
          d.amount,
          d.status
        ])
      }
    ]
  };
}

/** Bouton « Exporter en Excel » de la page Donations. */
function excelDons(dons) {
  return excel('donations-' + aujourdhui(), [feuilleDons('Registre des dons', dons)]);
}

/** Bouton « Exporter en Excel » de la page Donateurs. */
function excelDonateurs(list) {
  return excel('donateurs-' + aujourdhui(), [
    {
      name: 'Donateurs',
      title: 'Liste des donateurs',
      sub: excelInfo(nombre(list.length, 'donateur', 'donateurs')),
      widths: [32, 38, 20, 18, 16, 15, 20, 15],
      filter: true,
      tables: [
        {
          head: ['Nom', 'Email', 'Téléphone', 'Ville', 'Type', 'Inscription', 'Total donné', 'Statut'],
          types: ['text', 'text', 'text', 'text', 'text', 'date', 'money', 'status'],
          rows: list.map((u) => [u.name, u.email, u.phone, u.city, u.type, u.created_at, u.given, u.status])
        }
      ]
    }
  ]);
}

/** Rapport Excel d'une période : résumé avec graphique, mois de l'année, puis liste des dons. */
function rapportExcel(y, m) {
  const r = rapport(y, m);
  const pct = (a, b) => (b ? Math.round((a / b - 1) * 10000) / 10000 : a ? 'nouveau' : 0);
  const sheets = [
    {
      name: 'Résumé',
      title: 'Rapport des dons : ' + r.name,
      sub: excelInfo('Période comparée : ' + r.before),
      widths: [28, 20, 20, 20, 16, 24, 20, 20],
      chart: { title: 'Montant accepté par type de don (DH)', table: 1, cols: [1, 2] },
      tables: [
        // Pour les dons en attente et refusés, une hausse n'est pas une bonne nouvelle : l'écart reste sans couleur.
        {
          caption: 'Indicateurs',
          head: ['Indicateur', r.before, r.name, 'Écart', 'Évolution'],
          types: ['text', 'money', 'money', 'gapmoney', 'pct'],
          rows: r.lines.map((x) => [
            x.label,
            [x.was, x.type],
            [x.now, x.type],
            [x.now - x.was, x.good ? 'gap' + x.type : 'int'],
            x.good ? pct(x.now, x.was) : ''
          ])
        },
        {
          caption: 'Types de dons : hausses, baisses et manques',
          head: ['Type de don', r.before, r.name, 'Écart', 'Évolution', r.usual, 'Manque', 'En attente'],
          types: ['text', 'money', 'money', 'gapmoney', 'pct', 'money', 'money', 'money'],
          total: [1, 2, 3, 5, 6, 7],
          rows: r.types.map((x) => [
            x.name,
            x.was,
            x.now,
            x.now - x.was,
            pct(x.now, x.was),
            x.usual,
            x.missing,
            x.wait
          ])
        }
      ]
    }
  ];
  if (!m) {
    const d = chartData(y);
    sheets.push({
      name: 'Mois',
      title: `Mois par mois en ${y}`,
      sub: excelInfo('Montants des dons acceptés'),
      widths: [20, 16, 24, 24, 24, 22],
      chart: { title: 'Montant accepté par mois (DH)', table: 0, cols: [2, 3] },
      tables: [
        {
          head: [
            'Mois',
            'Dons reçus',
            `Collecté en ${y - 1}`,
            `Collecté en ${y}`,
            'Écart',
            'Nouveaux donateurs'
          ],
          types: ['text', 'int', 'money', 'money', 'gapmoney', 'int'],
          total: [1, 2, 3, 4, 5],
          rows: MOIS.map((name, i) => [
            name,
            d.count[i],
            d.amountPrev[i],
            d.amount[i],
            d.amount[i] - d.amountPrev[i],
            d.newDonors[i]
          ])
        }
      ]
    });
  }
  sheets.push(
    feuilleDons(
      'Liste des dons : ' + r.name,
      donsEntre(r.from, r.to).sort((a, b) => a.created_at.localeCompare(b.created_at))
    )
  );
  return excel(r.file, sheets);
}
