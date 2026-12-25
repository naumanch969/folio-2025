import sharp from 'sharp'
import fs from 'node:fs'

// Usage: node scripts/boards.js <folder with source screenshots>
// Crops each screenshot to the board format used by the projects and lab areas
const source = process.argv[2]

const boards = {
    projects: { autocaption: 'autocaption', brinn: 'brinn', qanoonmate: 'qanoonmate-plain', trainityhub: 'trainity', doctorguide: 'doctorguide', evaluate: 'evaluate', kaffy: 'kaffy', nimun: 'nimun', tedxnust: 'tedxnust', oteogo: 'oteogo' },
    lab: { fableframe: 'fableframe', syncboard: 'sincboard', codegem: 'codegem', swiftcart: 'swiftcart-store', interx: 'interx', musif: 'musify', potato: 'potato', memolink: 'memolink' },
}

const crop = (input, output, width, height) => sharp(input).resize(width, height, { fit: 'cover', position: 'top' }).webp({ quality: 86 }).toFile(output)

for(const [ area, files ] of Object.entries(boards))
{
    fs.mkdirSync(`static/${area}/images`, { recursive: true })

    for(const [ name, file ] of Object.entries(files))
    {
        await crop(`${source}/${file}.webp`, `static/${area}/images/${name}.webp`, 960, 540)
        if(area === 'lab')
            await crop(`${source}/${file}.webp`, `static/${area}/images/${name}-mini.webp`, 240, 136)
    }
}
