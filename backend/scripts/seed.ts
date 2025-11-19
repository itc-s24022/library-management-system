import prisma from '../src/libs/db.js'

async function main() {
  console.log('テストデータを投入中...')

  // 著者を作成
  const authors = [
    { id: '019a95ef-8f4d-7891-b890-4a628269691b', name: '掌田津耶乃' },
    { id: '019a95ef-8f4d-70c5-8ff7-5ca31296a756', name: '沼田哲史' },
    { id: '019a95ef-8f4d-7128-a2ff-e79f9c633129', name: '竹端尚人' },
    { id: '019a95ef-8f4d-73be-a848-90e68ae3fd08', name: '吉井健文' },
    { id: '019a95ef-8f4d-732d-8425-a2582f912601', name: '中山清喬' },
    { id: '019a95ef-8f4d-7a8f-96b0-180a088c93b7', name: '三宅英明' },
    { id: '019a95ef-8f4d-736f-b3fa-7203bcc85076', name: 'Jason R.Briggs' },
    { id: '019a95ef-8f4d-722c-ad3c-4b9c4c1b5d64', name: 'コーリー・アルソフ' },
    { id: '019a95ef-8f4d-71ec-b476-364d52fd2fc1', name: '川場隆' },
    { id: '019a95ef-8f4d-7f59-956a-58cb76f809fe', name: 'Gene' },
  ]

  for (const author of authors) {
    await prisma.author.upsert({
      where: { id: author.id },
      update: { name: author.name },
      create: author,
    })
    console.log(`著者を登録: ${author.name}`)
  }

  // 出版社を作成
  const publishers = [
    { id: '019a95f5-d68e-7f45-ba5b-e6d80bd4157e', name: '秀和システム' },
    { id: '019a95f5-d68e-7131-878f-1818beacb1d3', name: 'カットシステム' },
    { id: '019a95f5-d68e-73aa-aa7f-463d72faba8f', name: '技術評論社' },
    { id: '019a95f5-d68e-7d2f-a3f3-920f2b20d938', name: 'インプレス' },
    { id: '019a95f5-d68e-761f-8dad-b4c7f36f7a18', name: 'SBクリエイティブ' },
    { id: '019a95f5-d68e-725b-8a39-11d3feeae7ad', name: 'オーム社' },
    { id: '019a95f5-d68e-7a6f-95a1-956f9c2a9563', name: '日経BP' },
  ]

  for (const publisher of publishers) {
    await prisma.publisher.upsert({
      where: { id: publisher.id },
      update: { name: publisher.name },
      create: publisher,
    })
    console.log(`出版社を登録: ${publisher.name}`)
  }

  // 書籍を作成
  const books = [
    {
      isbn: BigInt('9784798070285'),
      title: 'Node.js 超入門[第4版]',
      authorId: '019a95ef-8f4d-7891-b890-4a628269691b',
      publisherId: '019a95f5-d68e-7f45-ba5b-e6d80bd4157e',
      publicationYear: 2023,
      publicationMonth: 7,
    },
    {
      isbn: BigInt('9784877834272'),
      title: 'やさしい Kotlin 入門',
      authorId: '019a95ef-8f4d-70c5-8ff7-5ca31296a756',
      publisherId: '019a95f5-d68e-7131-878f-1818beacb1d3',
      publicationYear: 2018,
      publicationMonth: 5,
    },
    {
      isbn: BigInt('9784287118594'),
      title: 'Kotlin サーバーサイドプログラミング実践開発',
      authorId: '019a95ef-8f4d-7128-a2ff-e79f9c633129',
      publisherId: '019a95f5-d68e-73aa-aa7f-463d72faba8f',
      publicationYear: 2021,
      publicationMonth: 4,
    },
    {
      isbn: BigInt('9784297140618'),
      title: '実践 Next.js ―App Router で進化する Web アプリ開発',
      authorId: '019a95ef-8f4d-73be-a848-90e68ae3fd08',
      publisherId: '019a95f5-d68e-73aa-aa7f-463d72faba8f',
      publicationYear: 2024,
      publicationMonth: 3,
    },
    {
      isbn: BigInt('9784295018469'),
      title: 'スッキリわかる SQL 入門 第4版 ドリル256問付き!',
      authorId: '019a95ef-8f4d-732d-8425-a2582f912601',
      publisherId: '019a95f5-d68e-7d2f-a3f3-920f2b20d938',
      publicationYear: 2024,
      publicationMonth: 2,
    },
    {
      isbn: BigInt('9784815624316'),
      title: '新しい Linux の教科書',
      authorId: '019a95ef-8f4d-7a8f-96b0-180a088c93b7',
      publisherId: '019a95f5-d68e-761f-8dad-b4c7f36f7a18',
      publicationYear: 2015,
      publicationMonth: 6,
    },
    {
      isbn: BigInt('9784274233838'),
      title: 'たのしいプログラミング Python ではじめよう!',
      authorId: '019a95ef-8f4d-736f-b3fa-7203bcc85076',
      publisherId: '019a95f5-d68e-725b-8a39-11d3feeae7ad',
      publicationYear: 2014,
      publicationMonth: 2,
    },
    {
      isbn: BigInt('9784822292270'),
      title: '独学プログラマー Python 言語の基本から仕事のやり方まで',
      authorId: '019a95ef-8f4d-722c-ad3c-4b9c4c1b5d64',
      publisherId: '019a95f5-d68e-7a6f-95a1-956f9c2a9563',
      publicationYear: 2018,
      publicationMonth: 2,
    },
    {
      isbn: BigInt('9784798067759'),
      title: '新わかりやすい Java 入門編 第3版',
      authorId: '019a95ef-8f4d-71ec-b476-364d52fd2fc1',
      publisherId: '019a95f5-d68e-7f45-ba5b-e6d80bd4157e',
      publicationYear: 2022,
      publicationMonth: 12,
    },
    {
      isbn: BigInt('9784815618599'),
      title: '体験しながら学ぶ ネットワーク技術入門',
      authorId: '019a95ef-8f4d-7f59-956a-58cb76f809fe',
      publisherId: '019a95f5-d68e-761f-8dad-b4c7f36f7a18',
      publicationYear: 2024,
      publicationMonth: 1,
    },
  ]

  for (const book of books) {
    await prisma.book.upsert({
      where: { isbn: book.isbn },
      update: {
        title: book.title,
        authorId: book.authorId,
        publisherId: book.publisherId,
        publicationYear: book.publicationYear,
        publicationMonth: book.publicationMonth,
      },
      create: book,
    })
    console.log(`書籍を登録: ${book.title}`)
  }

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
