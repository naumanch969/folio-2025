import { caseStudy } from './links.js'

const item = (title, name, path) => ({ title, url: caseStudy(path), image: `${name}.webp`, imageMini: `${name}-mini.webp` })

export default [
    item('FableFrame', 'fableframe', 'lab/fableframe'),
    item('Syncboard', 'syncboard', 'lab/syncboard'),
    item('CodeGem', 'codegem', 'lab/codegem'),
    item('SwiftCart', 'swiftcart', 'lab/swiftcart'),
    item('InterX', 'interx', 'lab/interx'),
    item('Musif', 'musif', 'lab/musif'),
    item('Potato Disease Detection', 'potato', 'lab/potato-disease-detection'),
    item('MemoLink', 'memolink', 'products/memolink'),
]
