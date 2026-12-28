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

/** Logo du site, placé en haut du document. cm : hauteur. L'image vient de exports/logo.js. */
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
