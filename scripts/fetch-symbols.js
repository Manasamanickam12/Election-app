// Usage: set GOOGLE_API_KEY and GOOGLE_CSE_ID in environment, then run
// node scripts/fetch-symbols.js

const fs = require('fs')
const path = require('path')
const https = require('https')

const queries = require('./party-queries.json')
const outDir = path.join(__dirname, '..', 'public', 'images')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

const API_KEY = process.env.GOOGLE_API_KEY
const CSE_ID = process.env.GOOGLE_CSE_ID
if (!API_KEY || !CSE_ID) {
  console.error('Missing GOOGLE_API_KEY or GOOGLE_CSE_ID environment variables')
  process.exit(1)
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https.get(url, res => {
      let data = ''
      res.on('data', chunk => { data += chunk })
      res.on('end', () => { try { resolve(JSON.parse(data)) } catch (e) { reject(e) } })
    }).on('error', reject)
  })
}

function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest)
    https.get(url, res => {
      if (res.statusCode !== 200) {
        file.close()
        fs.unlinkSync(dest)
        return reject(new Error('Failed to download ' + url + ' status ' + res.statusCode))
      }
      res.pipe(file)
      file.on('finish', () => file.close(() => resolve(dest)))
    }).on('error', err => {
      file.close()
      try { fs.unlinkSync(dest) } catch(e){}
      reject(err)
    })
  })
}

async function fetchImageFor(key, query) {
  try {
    const q = encodeURIComponent(query)
    const url = `https://www.googleapis.com/customsearch/v1?q=${q}&cx=${CSE_ID}&searchType=image&num=1&key=${API_KEY}`
    const res = await fetchJson(url)
    if (!res.items || res.items.length === 0) throw new Error('No image results for ' + query)
    const imgUrl = res.items[0].link
    const extMatch = imgUrl.match(/\.([a-zA-Z0-9]+)(?:\?|$)/)
    const ext = extMatch ? extMatch[1] : 'jpg'
    const fileName = `${key}.${ext}`
    const dest = path.join(outDir, fileName)
    await downloadFile(imgUrl, dest)
    console.log(`Saved ${key} -> ${fileName}`)
    return `/images/${fileName}`
  } catch (e) {
    console.error('Error fetching image for', key, e.message)
    return null
  }
}

;(async () => {
  const mapping = {}
  for (const [k, q] of Object.entries(queries)) {
    const img = await fetchImageFor(k, q)
    if (img) mapping[k] = img
  }
  const mapPath = path.join(outDir, 'symbol-map.json')
  fs.writeFileSync(mapPath, JSON.stringify(mapping, null, 2), 'utf8')
  console.log('Wrote mapping to', mapPath)
})()
