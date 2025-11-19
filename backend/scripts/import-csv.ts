import prisma from '../src/libs/db.js'
import fs from 'fs'
import path from 'path'
import {fileURLToPath} from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

function parseCSV(content: string): Array<Record<string, string>> {
  const lines = content.trim().split('\n')
  const headers = lines[0].split(',')
  
  return lines.slice(1).map(line => {
    const values = line.split(',')
    const obj: Record<string, string> = {}
    headers.forEach((header, index) => {
      obj[header.trim()] = values[index]?.trim() || ''
    })
    return obj
  })
}

async function main() {
  console.log('CSVファイルからデータをインポート中...')
  
  const dataDir = path.join(__dirname, '../data')
  
  // 著者をインポート
  console.log('\n📖 著者をインポート中...')
  const authorCSV = fs.readFileSync(path.join(dataDir, 'author.csv'), 'utf-8')
  const authors = parseCSV(authorCSV)
  
  for (const author of authors) {
    await prisma.author.upsert({
      where: {id: author.id},
      update: {name: author.name},
      create: {
        id: author.id,
        name: author.name,
      },
    })
    console.log(`  ✓ ${author.name}`)
  }
  
  // 出版社をインポート
  console.log('\n🏢 出版社をインポート中...')
  const publisherCSV = fs.readFileSync(path.join(dataDir, 'publisher.csv'), 'utf-8')
  const publishers = parseCSV(publisherCSV)
  
  for (const publisher of publishers) {
    await prisma.publisher.upsert({
      where: {id: publisher.id},
      update: {name: publisher.name},
      create: {
        id: publisher.id,
        name: publisher.name,
      },
    })
    console.log(`  ✓ ${publisher.name}`)
  }
  
  // 書籍をインポート
  console.log('\n📚 書籍をインポート中...')
  const bookCSV = fs.readFileSync(path.join(dataDir, 'book.csv'), 'utf-8')
  const books = parseCSV(bookCSV)
  
  for (const book of books) {
    const isbn = BigInt(book.isbn)
    const publicationYear = parseInt(book.publication_year)
    const publicationMonth = parseInt(book.publication_month)
    
    await prisma.book.upsert({
      where: {isbn},
      update: {
        title: book.title,
        authorId: book.author_id,
        publisherId: book.publisher_id,
        publicationYear,
        publicationMonth,
      },
      create: {
        isbn,
        title: book.title,
        authorId: book.author_id,
        publisherId: book.publisher_id,
        publicationYear,
        publicationMonth,
      },
    })
    console.log(`  ✓ ${book.title}`)
  }
  
  console.log('\n✅ インポートが完了しました！')
  console.log(`   著者: ${authors.length}件`)
  console.log(`   出版社: ${publishers.length}件`)
  console.log(`   書籍: ${books.length}件`)
}

main()
  .catch((e) => {
    console.error('❌ エラー:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
