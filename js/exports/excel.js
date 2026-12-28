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
