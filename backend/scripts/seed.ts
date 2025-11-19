import prisma from '../src/libs/db.js'

async function main() {
  console.log('テストデータを投入中...')

  // 著者を作成
  const author1 = await prisma.author.create({
    data: { name: '村上春樹' },
  })
  console.log('著者1を作成:', author1.name)

  const author2 = await prisma.author.create({
    data: { name: '東野圭吾' },
  })
  console.log('著者2を作成:', author2.name)

  const author3 = await prisma.author.create({
    data: { name: '夏目漱石' },
  })
  console.log('著者3を作成:', author3.name)

  // 出版社を作成
  const publisher1 = await prisma.publisher.create({
    data: { name: '講談社' },
  })
  console.log('出版社1を作成:', publisher1.name)

  const publisher2 = await prisma.publisher.create({
    data: { name: '文藝春秋' },
  })
  console.log('出版社2を作成:', publisher2.name)

  const publisher3 = await prisma.publisher.create({
    data: { name: '新潮社' },
  })
  console.log('出版社3を作成:', publisher3.name)

  // 書籍を作成
  await prisma.book.create({
    data: {
      isbn: BigInt('9784101001616'),
      title: 'ノルウェイの森',
      authorId: author1.id,
      publisherId: publisher1.id,
      publicationYear: 2004,
      publicationMonth: 9,
    },
  })
  console.log('書籍1を作成: ノルウェイの森')

  await prisma.book.create({
    data: {
      isbn: BigInt('9784062764036'),
      title: '容疑者Xの献身',
      authorId: author2.id,
      publisherId: publisher1.id,
      publicationYear: 2008,
      publicationMonth: 8,
    },
  })
  console.log('書籍2を作成: 容疑者Xの献身')

  await prisma.book.create({
    data: {
      isbn: BigInt('9784101001319'),
      title: 'こころ',
      authorId: author3.id,
      publisherId: publisher3.id,
      publicationYear: 2003,
      publicationMonth: 5,
    },
  })
  console.log('書籍3を作成: こころ')

  await prisma.book.create({
    data: {
      isbn: BigInt('9784167110031'),
      title: '白夜行',
      authorId: author2.id,
      publisherId: publisher2.id,
      publicationYear: 2002,
      publicationMonth: 5,
    },
  })
  console.log('書籍4を作成: 白夜行')

  await prisma.book.create({
    data: {
      isbn: BigInt('9784101001517'),
      title: '海辺のカフカ',
      authorId: author1.id,
      publisherId: publisher3.id,
      publicationYear: 2005,
      publicationMonth: 9,
    },
  })
  console.log('書籍5を作成: 海辺のカフカ')

  await prisma.book.create({
    data: {
      isbn: BigInt('9784167110123'),
      title: '秘密',
      authorId: author2.id,
      publisherId: publisher2.id,
      publicationYear: 2001,
      publicationMonth: 7,
    },
  })
  console.log('書籍6を作成: 秘密')

  console.log('✅ テストデータの投入が完了しました')
}

main()
  .catch((e) => {
    console.error('❌ エラー:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
