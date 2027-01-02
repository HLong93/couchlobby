// Public landing copy only. The room, games and Host Pass still open in the English app.
export const languages = [
  { lang: 'en', path: '/', name: 'English', label: 'Languages' },
  { lang: 'fr', path: '/fr/', name: 'Français', label: 'Langues' },
  { lang: 'ja', path: '/ja/', name: '日本語', label: '言語' },
  { lang: 'pt', path: '/pt/', name: 'Português', label: 'Idiomas' },
] as const

export type Language = typeof languages[number]
export type LandingLanguage = Exclude<Language, { lang: 'en' }>

type Landing = {
  title: string
  description: string
  h1: string
  intro: string
  free: string
  host: string
  busy: string
  error: string
  browse: string
  collection: string
  hint: string
  how: string
  steps: [string, string, string]
  picks: string
  games: { slug: string; title: string; text: string }[]
  passHeading: string
  offer: string
  passLink: string
  questions: string
  faq: [string, string][]
  privacy: string
  terms: string
}

export const landings: Record<LandingLanguage['lang'], Landing> = {
  fr: {
    title: 'Jeux de soirée gratuits sur navigateur | CouchLobby',
    description: 'Lancez une partie à 16 sans installation. Choisissez parmi 100 jeux, affichez la salle sur la télé et laissez chacun jouer sur son téléphone.',
    h1: 'Qui bluffe le mieux dans votre salon ?',
    intro: 'Affichez la partie sur la télé et gardez les indices secrets sur les téléphones. À vous de repérer qui improvise avant la fin du tour.',
    free: '100 jeux gratuits · Jusqu’à 16 joueurs sans pass',
    host: 'Ouvrir le salon',
    busy: 'Ouverture du salon…',
    error: 'Impossible d’ouvrir le salon. Vérifiez votre connexion et réessayez.',
    browse: 'Parcourir les jeux',
    collection: '/collections/tv-couch-party-games',
    hint: 'Le salon, les jeux et le paiement sont en anglais.',
    how: 'Une partie sans créer de compte',
    steps: [
      'Ouvrez le salon dans votre navigateur. Pas d’appli à installer, pas de compte à créer.',
      'Donnez le code à quatre caractères à vos amis. Chacun rejoint la salle sur son téléphone.',
      'Choisissez un jeu et lancez la première manche. Activez le mode télé pour que tout le canapé en profite.',
    ],
    picks: 'Par quel jeu commencer ?',
    games: [
      { slug: 'word-mole', title: 'Word Mole', text: 'Chacun décrit son mot sans trop en dire. Un indice un peu décalé suffit à lancer le débat.' },
      { slug: 'two-facts-one-fib', title: 'Two Facts One Fib', text: 'Racontez deux vérités et un mensonge. Même vos amis de toujours peuvent se tromper.' },
    ],
    passHeading: 'Plus de 16 autour de la table ?',
    offer: 'Weekend Party Pass : 4,99 USD pour 72 h, en un seul paiement, sans renouvellement automatique. Après confirmation, créez une nouvelle salle dans le même navigateur pour accueillir jusqu’à 32 joueurs. Chaque jeu garde sa propre limite. Conservez les cookies de ce navigateur pendant la durée du pass.',
    passLink: 'Ouvrir Host Pass',
    questions: 'Questions fréquentes',
    faq: [
      ['Faut-il télécharger une application pour jouer ?', 'Non. La partie se déroule dans le navigateur et les participants peuvent utiliser leur propre téléphone.'],
      ['Combien de personnes peuvent jouer gratuitement ?', 'Jusqu’à 16 joueurs peuvent rejoindre une salle en direct sans pass. Les 100 jeux sont accessibles gratuitement.'],
      ['Peut-on jouer sans télévision ?', 'Oui. Le mode télé sert à partager un grand écran, mais les appareils connectés suffisent pour rejoindre la salle.'],
      ['Quel jeu choisir pour briser la glace ?', 'Essayez Two Facts One Fib. Chacun raconte trois anecdotes et le groupe cherche celle qui est inventée.'],
      ['Y a-t-il des jeux à faire en solo ?', 'Oui. Les huit casse-têtes quotidiens de Morning Chronicle sont gratuits, même sans organiser de soirée.'],
      ['Nous sommes 20. Chacun doit-il acheter un pass ?', 'Non. La personne qui organise active le Weekend Party Pass, puis crée une nouvelle salle pour le groupe.'],
      ['Le pass agrandit-il une salle déjà ouverte ?', 'Non. Créez une nouvelle salle après l’activation pour bénéficier de la limite de 32 joueurs actifs.'],
      ['Le pass se renouvelle-t-il le week-end suivant ?', 'Non. Il dure 72 heures et prend fin automatiquement. Les jeux gratuits restent accessibles ensuite.'],
    ],
    privacy: 'Confidentialité',
    terms: 'Conditions et remboursements',
  },
  ja: {
    title: 'スマホ1台で遊べるパーティーゲーム｜CouchLobby',
    description: '3人で遊べるWord Moleや、4人からのHidden Insiderを紹介。スマホを回してお題を確認する遊び方も、リビングのテレビを囲んで各自のスマホで参加する方法も、登録不要です。',
    h1: 'スマホは1台。違うお題を引いたのは誰？',
    intro: '自分の番だけ画面を長押し。お題を隠して隣の人に渡したら、あとはみんなの一言が手がかりです。リビングのテレビで遊ぶなら、部屋を作って各自のスマホで参加しましょう。',
    free: '全100ゲーム無料・1部屋16人までパス不要',
    host: '無料で部屋を作る',
    busy: '部屋を作成中…',
    error: '部屋を作れませんでした。通信環境を確認して、もう一度お試しください。',
    browse: '1台で遊べるゲームを選ぶ',
    collection: '/collections/one-phone-pass-and-play',
    hint: '部屋の操作画面、ゲームのお題、決済画面は英語です。',
    how: '登録不要。みんなで遊ぶまでの3ステップ',
    steps: [
      '幹事が「無料で部屋を作る」を押します。アプリのインストールもログインも不要です。',
      '画面に出た4文字のコードを伝えます。みんなが自分のスマホで入力すると、同じ部屋に入れます。',
      '人数に合うゲームを選んでスタート。テレビには共通の画面だけを映し、秘密のお題は手元で確認します。',
    ],
    picks: '料理を待つ間にひと勝負',
    games: [
      { slug: 'word-mole', title: '3人そろったらWord Mole', text: '少しだけ違うお題を持つ人が紛れています。答えをそのまま言わずに、順番にヒントを出してみましょう。' },
      { slug: 'hidden-insider', title: '4人以上ならHidden Insider', text: 'お題を知らない人が、みんなの話から答えを探ります。知っているふりがうまいのは誰でしょうか。' },
    ],
    passHeading: '別々の端末で17人以上が集まるときに',
    offer: 'Weekend Party Passは1回4.99米ドルで、お支払いから72時間有効です。自動更新はありません。幹事の方が購入したブラウザで新しい部屋を作ると、最大32人まで参加できます。利用中はCookieを削除しないでください。スマホ1台で回して遊ぶだけなら購入は不要です。',
    passLink: 'Host Passを開く',
    questions: 'よくある質問',
    faq: [
      ['全員がスマホを持っていなくても遊べますか？', 'はい。1台を回して遊ぶ形式なら、代表者のスマホだけで参加できます。参加者ごとのアプリは必要ありません。'],
      ['3人で短時間に遊べるゲームはありますか？', 'Word Moleは3〜12人向けで、1回の目安は5〜10分です。場所を当てるPlace Sleuthも3人から遊べます。'],
      ['お題が次の人に見えてしまいませんか？', '長押しをやめて、カードが伏せられたのを確認してから渡してください。手元の画面をテレビに映さないのもコツです。'],
      ['Hidden Insiderは何人から遊べますか？', '4〜12人で遊べます。お題を知らない人が一人いるので、最初から答えを言わずにヒントを出し合います。'],
      ['お題はすべて日本語ですか？', 'いいえ。英語のお題やルールを全員で読めそうか、始める前にお試しください。'],
      ['順番に回す場合もルームコードが必要ですか？', '1台で交代する場合は、各自がコードを入力する必要はありません。コードは別々の端末から同じ部屋に参加するときに使います。'],
      ['16人で遊べるゲームはありますか？', 'Two Facts One Fibは3〜16人向けです。部屋の定員とは別に、ゲームごとの対応人数をご確認ください。'],
      ['大人数用のパスを買うと今の部屋が広がりますか？', 'いいえ。お支払い後、同じブラウザで新しい部屋を作ると、最大32人が参加できます。各ゲームの対応人数は変わりません。'],
    ],
    privacy: 'プライバシー',
    terms: '利用規約・返金',
  },
  pt: {
    title: 'Jogos de festa na TV pelo celular sem baixar | CouchLobby',
    description: 'Reúna até 16 pessoas grátis no navegador, sem app nem cadastro. Use o celular como controle na TV ou no Zoom e gere rodadas em português com IA.',
    h1: 'Jogos de festa na TV usando o celular como controle',
    intro: 'Coloque o placar na TV ou compartilhe a tela no Zoom enquanto cada pessoa responde pelo próprio celular. 100 jogos grátis sem instalar nada — agora com gerador de rodadas personalizadas em português para as piadas internas da turma.',
    free: '100 jogos grátis · Salas grátis até 16 pessoas · Pacote com IA em português',
    host: 'Criar sala grátis agora',
    busy: 'Criando a sala…',
    error: 'Não foi possível criar a sala. Confira sua conexão e tente de novo.',
    browse: 'Escolher um jogo',
    collection: '/collections/tv-couch-party-games',
    hint: 'Os pacotes de festa com IA são gerados em português na hora; os nomes dos minijogos na sala ficam em inglês com guia simples na tela.',
    how: 'Como jogar sem criar conta',
    steps: [
      'Abra uma sala no navegador do notebook ou celular. Não precisa baixar app nem fazer cadastro.',
      'Passe o código de sala de quatro letras para a turma. Cada pessoa entra pelo navegador do próprio celular.',
      'Escolha um jogo para a TV ou Zoom — ou gere abaixo 15 cartas em português com as piadas internas do grupo.',
    ],
    picks: 'Qual vai ser o primeiro jogo?',
    games: [
      { slug: 'two-facts-one-fib', title: 'Two Facts One Fib', text: 'Cada pessoa conta duas verdades e uma mentira. O grupo vota na história inventada.' },
      { slug: 'word-mole', title: 'Word Mole', text: 'Quase todos recebem a mesma palavra. Quem recebe outra tenta passar pela conversa sem levantar suspeitas.' },
    ],
    passHeading: 'A festa vai passar de 16 pessoas?',
    offer: 'Weekend Party Pass: US$ 4,99 por 72 horas, em pagamento único, sem assinatura e sem renovação automática. Após a confirmação, crie uma nova sala no mesmo navegador para receber até 32 jogadores ativos. O limite de cada jogo continua o mesmo. Não apague os cookies desse navegador enquanto usar o passe.',
    passLink: 'Ver Weekend Party Pass (US$ 4,99)',
    questions: 'Perguntas frequentes',
    faq: [
      ['É preciso instalar algum aplicativo?', 'Não. Basta abrir o CouchLobby no navegador do celular ou notebook e entrar na sala com o código de quatro letras.'],
      ['Quantas pessoas podem jogar grátis?', 'Até 16 jogadores ativos por sala ao vivo. Todos os 100 jogos e os 8 desafios diários são grátis.'],
      ['A TV é obrigatória?', 'Não. O modo TV ajuda na sala de estar, mas você também pode compartilhar a tela no Zoom ou jogar com um só celular na roda.'],
      ['Dá para gerar rodadas em português com piadas da turma?', 'Sim. O gerador com IA nesta página cria 15 cartas em português do Brasil na hora usando as histórias do seu grupo. Os nomes dos minijogos na sala ficam em inglês.'],
      ['Há desafios para jogar a sós?', 'Sim. A coleção Morning Chronicle oferece oito desafios diários gratuitos, sem precisar reunir o grupo.'],
      ['Cada convidado precisa comprar o passe?', 'Não. Apenas quem organiza a festa compra o Weekend Party Pass (US$ 4,99 por 72 h) e abre uma nova sala para até 32 participantes ativos.'],
      ['Posso usar o passe numa sala que já existe?', 'Não. Para receber até 32 pessoas, abra uma nova sala no mesmo navegador depois de ativar o passe antes de enviar o convite.'],
      ['Quanto tempo dura o Weekend Party Pass?', 'O acesso dura 72 horas a partir do pagamento, em cobrança única. Não há renovação automática nem mensalidade.'],
    ],
    privacy: 'Privacidade',
    terms: 'Termos e reembolsos',
  },
}
