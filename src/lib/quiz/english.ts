import { c, type ChoiceQuizDef } from "./types";
import { ENGLISH_MORE_ADVANCED, ENGLISH_MORE_BEGINNER, ENGLISH_MORE_INTERMEDIATE } from "./english-more";

const PICTURE = "그림에 알맞은 영어 낱말은?";
const TO_EN = "이 우리말을 영어로 하면?";
const TO_KO = "이 영어의 뜻은?";
const REPLY = "이 질문에 알맞은 대답은?";
const FILL = "빈칸에 알맞은 말은?";

export const ENGLISH_QUIZ: ChoiceQuizDef = {
  slug: "english",
  toolId: "english-quiz",
  name: "영단어 퀴즈",
  emoji: "🔤",
  theme: { accent: "#be185d", soft: "#fdf2f8", text: "#9d174d", border: "#fbcfe8", deep: "#9d174d" },
  subject: "영단어",
  hubTitle: "초등 영단어 퀴즈 (초급·중급·고급)",
  hubDescription:
    "초등 영단어 퀴즈입니다. 초급은 그림 보고 낱말 고르기, 중급은 3~4학년 교과서 낱말과 인사말, 고급은 5~6학년 문장과 문법으로 단계마다 열 문제씩 풀어요.",
  hubLead: "그림 보고 낱말 고르기부터 문장 속 빈칸까지, 단계를 골라 풀어 보세요.",
  hubIntro: [
    "초등학교 영어 수업은 3학년부터 시작합니다. 그 전에는 그림과 소리로 영어를 친숙하게 만나고, 3~4학년에는 날씨, 요일, 가족, 인사처럼 생활 속 낱말과 짧은 대화를, 5~6학년에는 지난 일과 비교처럼 문장 짜임을 배웁니다.",
    "이 퀴즈도 그 흐름을 따랐습니다. 초급은 사과, 강아지처럼 그림만 보고 고를 수 있는 아주 쉬운 낱말이고, 중급은 우리말과 영어를 짝 짓고 짧은 질문에 알맞은 대답을 고르며, 고급은 문장 빈칸에 알맞은 동사나 전치사를 고르는 중학교 1학년 수준 문제까지 나옵니다.",
    "소리는 나오지 않고, 답을 고르면 낱말의 뜻과 쓰임을 우리말로 짧게 풀어 줍니다.",
  ],
  hubSummary: [
    "초등 영어 교과 흐름에 맞춘 세 단계예요. 초급은 그림 보고 낱말 고르기(1~2학년), 중급은 요일·가족·인사 같은 생활 낱말과 짧은 대화(3~4학년), 고급은 문장 빈칸에 알맞은 낱말 고르기(5~6학년)예요.",
    "단계마다 100문제 가운데 10문제를 무작위로 내고, 답을 고르면 바로 정답과 우리말 풀이가 나와요.",
    "다 풀면 틀린 문제만 다시 풀거나 새 문제 10개를 이어서 풀 수 있어요.",
  ],
  hubFaqs: [
    {
      question: "영어를 아직 배우지 않은 1~2학년도 풀 수 있나요?",
      answer:
        "네. 초급은 그림 하나를 보고 영어 낱말 세 개 가운데 하나를 고르는 문제라, 알파벳을 조금 읽을 줄 알면 충분합니다. 낱말은 apple, dog, car처럼 그림책과 노래에 자주 나오는 것만 골랐습니다. 부모님이 보기를 읽어 주셔도 좋아요.",
    },
    {
      question: "소리로 듣는 기능은 없나요?",
      answer:
        "이 퀴즈는 소리를 내지 않습니다. 대신 풀이에 뜻과 쓰임을 적어 두었으니, 결과 화면을 보며 함께 소리 내어 읽어 보세요.",
    },
    {
      question: "점수나 기록이 저장되나요?",
      answer: "아니요. 점수는 이 화면에서만 보여 주고 어디에도 저장하지 않습니다. 회원 가입 없이 무료로 풀 수 있습니다.",
    },
  ],
  masterName: "영단어 박사",
  sources: [
    { title: "교육부 2022 개정 영어과 교육과정", href: "https://ncic.re.kr/" },
    { title: "Cambridge Dictionary", href: "https://dictionary.cambridge.org/" },
  ],
  levels: {
    beginner: {
      emoji: "🍎",
      tagline: "그림 보고 고르는 아주 쉬운 첫 영어 낱말",
      intro: [
        "초급은 영어 수업을 시작하기 전인 1~2학년을 위한 그림 낱말 단계입니다. 화면에 사과, 강아지, 자동차 같은 그림이 크게 나오고, 영어 낱말 세 개 가운데 그림에 맞는 것을 고르면 됩니다.",
        "낱말은 모두 세 글자에서 다섯 글자 남짓한 쉬운 것으로 골랐고, 오답 보기는 첫 글자가 같거나 모양이 비슷한 낱말로 넣어 ‘첫소리만 보고 찍기’보다 끝까지 읽어 보게 했습니다. 답을 고르면 우리말 뜻이 함께 나와요.",
      ],
      description:
        "초등 1~2학년 영단어 퀴즈. 사과, 강아지, 자동차 같은 그림을 보고 apple, dog, car처럼 알맞은 영어 낱말을 세 보기에서 고르는 열 문제입니다.",
      faqs: [
        {
          question: "알파벳을 다 몰라도 되나요?",
          answer:
            "처음에는 부모님이 보기를 소리 내어 읽어 주고 아이가 그림에 맞는 소리를 고르게 해도 좋습니다. 몇 번 풀다 보면 dog, cat, sun처럼 짧은 낱말은 글자 모양으로 먼저 알아보게 됩니다.",
        },
      ],
      items: [
        c(PICTURE, "apple", ["ant", "egg"], "apple은 사과예요.", "🍎"),
        c(PICTURE, "banana", ["bag", "bread"], "banana는 바나나예요.", "🍌"),
        c(PICTURE, "dog", ["duck", "doll"], "dog는 개, 강아지예요.", "🐶"),
        c(PICTURE, "cat", ["cap", "car"], "cat은 고양이예요.", "🐱"),
        c(PICTURE, "fish", ["fox", "flower"], "fish는 물고기예요.", "🐟"),
        c(PICTURE, "bird", ["bear", "bed"], "bird는 새예요.", "🐦"),
        c(PICTURE, "egg", ["apple", "eye"], "egg는 달걀이에요.", "🥚"),
        c(PICTURE, "milk", ["moon", "mouse"], "milk는 우유예요.", "🥛"),
        c(PICTURE, "car", ["cat", "cake"], "car는 자동차예요.", "🚗"),
        c(PICTURE, "bus", ["ball", "box"], "bus는 버스예요.", "🚌"),
        c(PICTURE, "book", ["boat", "bike"], "book은 책이에요.", "📕"),
        c(PICTURE, "ball", ["bell", "bus"], "ball은 공이에요.", "⚽"),
        c(PICTURE, "sun", ["star", "snow"], "sun은 해예요.", "☀️"),
        c(PICTURE, "moon", ["milk", "map"], "moon은 달이에요.", "🌙"),
        c(PICTURE, "star", ["sun", "sock"], "star는 별이에요.", "⭐"),
        c(PICTURE, "tree", ["train", "toy"], "tree는 나무예요.", "🌳"),
        c(PICTURE, "flower", ["fish", "frog"], "flower는 꽃이에요.", "🌷"),
        c(PICTURE, "cake", ["cup", "cow"], "cake는 케이크예요.", "🎂"),
        c(PICTURE, "pig", ["pen", "pizza"], "pig는 돼지예요.", "🐷"),
        c(PICTURE, "cow", ["cat", "corn"], "cow는 소예요.", "🐮"),
        c(PICTURE, "duck", ["dog", "door"], "duck은 오리예요.", "🦆"),
        c(PICTURE, "bear", ["bird", "bean"], "bear는 곰이에요.", "🐻"),
        c(PICTURE, "lion", ["lemon", "leg"], "lion은 사자예요.", "🦁"),
        c(PICTURE, "rabbit", ["robot", "rain"], "rabbit은 토끼예요.", "🐰"),
        c(PICTURE, "pencil", ["piano", "panda"], "pencil은 연필이에요.", "✏️"),
        c(PICTURE, "frog", ["fork", "flag"], "frog는 개구리예요.", "🐸"),
        c(PICTURE, "hat", ["hand", "house"], "hat은 모자예요.", "👒"),
      ],
      moreItems: ENGLISH_MORE_BEGINNER,
    },
    intermediate: {
      emoji: "🚌",
      tagline: "3~4학년 교과서 낱말과 짧은 대화",
      intro: [
        "중급은 영어 수업을 막 시작한 3~4학년 교과서 수준입니다. 요일, 계절, 가족, 날씨, 숫자, 직업처럼 생활 속 낱말을 우리말과 짝 짓고, “How old are you?”, “How’s the weather?” 같은 짧은 질문에 알맞은 대답을 고릅니다.",
        "초급과 달리 그림 없이 글자로만 나오고 보기가 네 개입니다. kitchen과 chicken, twelve와 twenty처럼 모양이나 소리가 비슷한 낱말을 함께 넣어, 낱말을 끝까지 정확히 읽어야 맞힐 수 있게 했어요.",
      ],
      description:
        "초등 3~4학년 영단어 퀴즈. 요일, 가족, 날씨, 직업 낱말과 How old are you? 같은 짧은 대화를 네 보기로 고르는 열 문제입니다.",
      faqs: [
        {
          question: "중급은 어떤 낱말이 나오나요?",
          answer:
            "3~4학년 영어 교과서에서 자주 다루는 요일, 계절, 가족, 감정, 숫자, 장소, 직업 낱말과 인사, 나이, 날씨, 시각을 묻고 답하는 표현이 나옵니다. kitchen과 chicken처럼 비슷하게 생긴 낱말이 함께 나오니 끝까지 읽어 보세요.",
        },
      ],
      items: [
        c(TO_EN, "Monday", ["Sunday", "Tuesday", "Friday"], "Monday는 월요일이에요. Sunday는 일요일, Tuesday는 화요일이에요.", "월요일"),
        c(TO_EN, "summer", ["spring", "fall", "winter"], "summer는 여름이에요. spring은 봄, fall은 가을, winter는 겨울이에요.", "여름"),
        c(TO_EN, "grandmother", ["grandfather", "mother", "sister"], "grandmother는 할머니예요. grandfather는 할아버지예요.", "할머니"),
        c(TO_EN, "hungry", ["happy", "angry", "sleepy"], "hungry는 배고픈이에요. angry는 화난, sleepy는 졸린이에요.", "배고픈"),
        c(TO_EN, "twelve", ["twenty", "two", "eleven"], "twelve는 12예요. twenty는 20, eleven은 11이에요.", "12 (열둘)"),
        c(TO_EN, "kitchen", ["chicken", "bedroom", "kitten"], "kitchen은 부엌이에요. chicken은 닭, kitten은 새끼 고양이예요.", "부엌"),
        c(TO_EN, "doctor", ["dancer", "teacher", "driver"], "doctor는 의사예요.", "의사"),
        c(TO_EN, "library", ["playground", "hospital", "bakery"], "library는 도서관이에요. bakery는 빵집이에요.", "도서관"),
        c(TO_EN, "Turn right.", ["Turn left.", "Go straight.", "Stop here."], "right는 오른쪽, left는 왼쪽이에요.", "오른쪽으로 도세요."),
        c(TO_KO, "코", ["눈", "입", "귀"], "nose는 코예요. eye는 눈, mouth는 입, ear는 귀예요.", "nose"),
        c(TO_KO, "수요일", ["목요일", "화요일", "토요일"], "Wednesday는 수요일이에요. 철자에 소리 나지 않는 d가 숨어 있어요.", "Wednesday"),
        c(TO_KO, "지우개", ["연필", "자", "가위"], "eraser는 지우개예요. ruler는 자, scissors는 가위예요.", "eraser"),
        c(TO_KO, "축구하자.", ["축구를 좋아해.", "축구 잘하니?", "축구를 봤어."], "Let's ~는 ‘~하자’라는 뜻이에요.", "Let's play soccer."),
        c(TO_KO, "앉아 주세요.", ["일어나 주세요.", "들어오세요.", "조용히 해 주세요."], "sit down은 앉다예요. stand up은 일어나다예요.", "Sit down, please."),
        c(TO_KO, "나는 감기에 걸렸어.", ["나는 추워.", "나는 콧물이 좋아.", "나는 차가운 걸 가졌어."], "have a cold는 감기에 걸리다라는 뜻이에요.", "I have a cold."),
        c(REPLY, "My name is Minji.", ["I'm fine, thank you.", "I'm ten years old.", "It's sunny."], "이름을 묻는 말이에요.", "What's your name?"),
        c(REPLY, "I'm ten years old.", ["I'm Minji.", "It's ten o'clock.", "I'm fine."], "How old are you?는 나이를 묻는 말이에요.", "How old are you?"),
        c(REPLY, "It's rainy.", ["I'm happy.", "It's Monday.", "It's on the desk."], "How's the weather?는 날씨를 묻는 말이에요.", "How's the weather?"),
        c(REPLY, "It's three o'clock.", ["It's Tuesday.", "It's sunny.", "I'm three years old."], "What time is it?은 몇 시인지 묻는 말이에요.", "What time is it?"),
        c(REPLY, "Yes, I can.", ["Yes, I do.", "Yes, it is.", "Yes, I am."], "Can you ~?로 물으면 can으로 대답해요.", "Can you swim?"),
        c(REPLY, "It's on the desk.", ["It's blue.", "It's mine.", "It's cold."], "Where is ~?는 어디 있는지 묻는 말이에요. on은 ‘~ 위에’예요.", "Where is my cap?"),
        c(REPLY, "You're welcome.", ["That's okay.", "Me too.", "Good morning."], "고맙다는 말에는 You're welcome.(천만에요)으로 대답해요.", "Thank you."),
        c(REPLY, "That's okay.", ["You're welcome.", "Nice to meet you.", "See you."], "미안하다는 말에는 That's okay.(괜찮아)로 대답해요.", "I'm sorry."),
        c(REPLY, "Yes, I do.", ["Yes, I can.", "Yes, it is.", "Yes, I am."], "Do you like ~?로 물으면 do로 대답해요.", "Do you like pizza?"),
        c("반대말로 알맞은 것은?", "short", ["small", "long", "high"], "tall(키가 큰)의 반대말은 short(키가 작은)예요. small은 크기가 작은 것이에요.", "tall"),
        c("반대말로 알맞은 것은?", "hot", ["cloudy", "cute", "fast"], "cold(추운)의 반대말은 hot(더운)이에요.", "cold"),
        c("나머지와 다른 무리의 낱말은?", "pencil", ["red", "blue", "yellow"], "red, blue, yellow는 색깔이고 pencil은 연필이에요."),
      ],
      moreItems: ENGLISH_MORE_INTERMEDIATE,
    },
    advanced: {
      emoji: "🌍",
      tagline: "5~6학년 문장, 시제, 전치사와 중1 맛보기",
      intro: [
        "고급은 5~6학년 영어와 중학교 1학년 첫 단원 수준입니다. 낱말 뜻보다 문장 짜임을 묻는 문제가 많아서, “She ___ to school every day.”처럼 빈칸에 들어갈 동사의 모양, 지난 일을 나타내는 말, 비교하는 말, in/on/at 같은 전치사를 골라야 합니다.",
        "borrow와 lend, wear와 where처럼 헷갈리는 짝, “It’s not my cup of tea.”처럼 낱말 뜻만으로는 풀리지 않는 표현, “Have you ever been to Jeju?” 같은 중학교 문장도 섞었습니다. 보기 네 개가 모두 진짜 영어 낱말이라 문장을 끝까지 읽고 골라야 해요.",
      ],
      description:
        "초등 5~6학년 영단어 퀴즈. 동사 모양, 과거형, 비교급, in/on/at, borrow/lend처럼 문장 짜임을 묻는 네 보기 열 문제입니다. 중학교 1학년 맛보기 문제도 있어요.",
      faqs: [
        {
          question: "고급은 낱말 시험인가요, 문법 시험인가요?",
          answer:
            "둘 다입니다. 낱말 뜻을 묻는 문제도 있지만, 대부분은 문장 안에서 알맞은 모양을 고르는 문제입니다. 예를 들어 she 뒤에는 go가 아니라 goes, yesterday가 있으면 지난 일을 나타내는 watched를 씁니다. 틀린 문제는 풀이의 ‘이유’ 부분을 꼭 읽어 보세요.",
        },
      ],
      items: [
        c(FILL, "goes", ["go", "going", "gone"], "she, he처럼 한 사람(나와 너 말고)이 날마다 하는 일에는 동사 끝에 -s, -es를 붙여요.", "She ___ to school every day."),
        c(FILL, "watched", ["watch", "watches", "watching"], "yesterday(어제)가 있으니 지난 일을 나타내는 watched를 써요.", "Yesterday I ___ a movie."),
        c(FILL, "did", ["do", "done", "does"], "last night(어젯밤)이 있으니 do의 과거형 did를 써요.", "I ___ my homework last night."),
        c(FILL, "taller", ["tall", "tallest", "more tall"], "than(~보다)이 있으면 비교하는 말 taller를 써요.", "Tom is ___ than Jim."),
        c(FILL, "highest", ["higher", "high", "most high"], "the와 ‘한국에서’가 있으니 가장 높다는 뜻의 highest를 써요.", "Hallasan is the ___ mountain in South Korea."),
        c(FILL, "are", ["is", "am", "be"], "two cats처럼 여럿일 때는 There are를 써요.", "There ___ two cats under the table."),
        c(FILL, "in", ["on", "at", "to"], "연도, 달, 계절 앞에는 in을 써요.", "I was born ___ 2015."),
        c(FILL, "on", ["in", "at", "by"], "요일과 날짜 앞에는 on을 써요.", "Let's meet ___ Monday."),
        c(FILL, "at", ["in", "on", "for"], "몇 시처럼 정확한 시각 앞에는 at을 써요.", "The class starts ___ nine o'clock."),
        c(FILL, "play", ["plays", "playing", "played"], "can 뒤에는 동사의 기본 모양을 써요.", "He can ___ the piano."),
        c(FILL, "much", ["many", "old", "long"], "값을 물을 때는 How much ~?를 써요.", "A: How ___ is it?  B: It's 5,000 won."),
        c(FILL, "an", ["a", "two", "many"], "umbrella처럼 모음 소리로 시작하는 낱말 앞에는 a가 아니라 an을 써요.", "He has ___ umbrella."),
        c(FILL, "is", ["are", "am", "be"], "My sister는 한 사람이니 is를 써요. 지금 하는 중이라는 뜻의 is watching이에요.", "My sister ___ watching TV now."),
        c(FILL, "wear", ["where", "were", "ware"], "안경이나 옷을 ‘착용하다’는 wear예요. where는 ‘어디’, were는 are의 과거형이에요.", "I ___ glasses."),
        c("buy의 과거형은?", "bought", ["buyed", "brought", "buys"], "buy(사다)의 과거형은 bought예요. brought는 bring(가져오다)의 과거형이라 헷갈리기 쉬워요."),
        c(TO_KO, "빌리다", ["빌려주다", "돌려주다", "사다"], "borrow는 남의 것을 빌리는 것, lend는 내 것을 빌려주는 것이에요.", "borrow"),
        c(TO_KO, "등산 가는 게 어때?", ["왜 등산을 안 가?", "등산 가지 말자.", "왜 등산을 갔어?"], "Why don't we ~?는 ‘왜’를 묻는 말이 아니라 ‘~하는 게 어때?’ 하고 제안하는 말이에요.", "Why don't we go hiking?"),
        c(TO_KO, "나는 수학을 잘해.", ["나는 수학이 좋아.", "수학은 어려워.", "지금은 수학 시간이야."], "be good at ~은 ‘~을 잘하다’라는 뜻이에요.", "I'm good at math."),
        c(TO_KO, "배불러요.", ["졸려요.", "바빠요.", "목말라요."], "I'm full.은 배가 부르다는 뜻이에요.", "I'm full."),
        c(TO_KO, "내 취향이 아니야.", ["내 찻잔이 아니야.", "나는 차를 안 마셔.", "내 컵이 없어."], "not my cup of tea는 ‘내가 좋아하는 것이 아니다’라는 뜻의 관용 표현이에요.", "It's not my cup of tea."),
        c("길 안내를 듣고 도착하는 곳은?", "은행 옆", ["은행 앞", "은행 뒤", "은행 맞은편"], "next to는 ‘~ 옆에’예요. in front of는 앞, behind는 뒤, across from은 맞은편이에요.", "Go straight and turn left. It's next to the bank."),
        c(REPLY, "Yes, I have.", ["Yes, I did.", "Yes, I am.", "Yes, I was."], "Have you ever ~?(~해 본 적 있니?)로 물으면 have로 대답해요. 중학교에서 배우는 표현이에요.", "Have you ever been to Jeju?"),
        c(REPLY, "Sure, no problem.", ["I'm fine, thank you.", "It's under the bed.", "No, it isn't."], "Could you help me?는 도와줄 수 있는지 부탁하는 말이에요.", "Could you help me?"),
        c(REPLY, "I went to the zoo.", ["I go to the zoo.", "I'm going to the zoo.", "I like the zoo."], "last weekend(지난 주말)에 한 일을 물었으니 과거형 went로 대답해요.", "What did you do last weekend?"),
        c(REPLY, "I'm going to visit my grandma.", ["I visited my grandma.", "I visit my grandma yesterday.", "I was visiting my grandma."], "tomorrow(내일) 할 일은 be going to로 말해요.", "What are you going to do tomorrow?"),
        c("과일이 아닌 것은?", "carrot", ["grape", "peach", "lemon"], "carrot(당근)은 채소예요. grape는 포도, peach는 복숭아, lemon은 레몬이에요."),
        c("뜻이 나머지와 다른 하나는?", "angry", ["happy", "glad", "pleased"], "happy, glad, pleased는 모두 기쁜이라는 뜻이고 angry는 화난이에요."),
      ],
      moreItems: ENGLISH_MORE_ADVANCED,
    },
  },
};
