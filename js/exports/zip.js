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

/** Fabrique le fichier et le télécharge. */
async function telecharger(name, type, files) {
  const blob = await zip(files, 'application/vnd.openxmlformats-officedocument.' + type);
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
