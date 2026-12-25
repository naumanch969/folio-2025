import sharp from 'sharp'
import fs from 'node:fs'

// Usage: node scripts/boards.js <folder with one <slug>.webp per project>
// Resizes each project picture to the board format used by the projects and lab areas
const source = process.argv[2]

const boards = {
    projects: { autocaption: 'autocaption', brinn: 'brinn', muncircuit: 'munbook', qanoonmate: 'qanoonmate', trainityhub: 'trainityhub', doctorguide: 'doctorguide', evaluate: 'evaluate', kaffy: 'kaffy', nimun: 'nimun', tedxnust: 'tedxnust', oteogo: 'oteogo' },
    lab: { fableframe: 'fableframe', syncboard: 'syncboard', codegem: 'codegem', swiftcart: 'swiftcart', interx: 'interx', musif: 'musif', potato: 'potato-disease-detection', memolink: 'memolink' },
}

const crop = (input, output, width, height) => sharp(input).resize(width, height, { fit: 'cover' }).webp({ quality: 86 }).toFile(output)

for(const [ area, files ] of Object.entries(boards))
{
    fs.mkdirSync(`static/${area}/thumbs`, { recursive: true })

    for(const [ name, file ] of Object.entries(files))
    {
        await crop(`${source}/${file}.webp`, `static/${area}/thumbs/${name}.webp`, 960, 540)
        if(area === 'lab')
            await crop(`${source}/${file}.webp`, `static/${area}/thumbs/${name}-mini.webp`, 240, 136)
    }
}
