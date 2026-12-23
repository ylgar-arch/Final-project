import { ref, watch } from 'vue'
export const languages = [
  { key: 'ru', label: 'RU' },
  { key: 'kk', label: 'ҚАЗ' },
  { key: 'en', label: 'EN' },
]
const inBrowser = typeof document !== 'undefined'
const saved = inBrowser ? localStorage.getItem('gramont-language') : null
export const language = ref(languages.some((l) => l.key === saved) ? saved : 'ru')
watch(
  language,
  (v) => {
    if (!inBrowser) return
    localStorage.setItem('gramont-language', v)
    document.documentElement.lang = v
  },
  { immediate: true },
)
export const dateLocale = () =>
  ({ ru: 'ru-RU', kk: ['kk-KZ', 'ru-KZ'], en: 'en-GB' })[language.value]
const strings = {
  'Contact details': ['Контактные данные', 'Байланыс деректері'],
  'Contact phone': ['Номер телефона', 'Телефон нөмірі'],
  'Enter a valid contact phone number': [
    'Введите корректный номер телефона',
    'Дұрыс телефон нөмірін енгізіңіз',
  ],
  'We will use your phone to contact you about this order.': [
    'Мы свяжемся с вами по этому номеру для уточнения заказа.',
    'Тапсырысты нақтылау үшін осы нөмір арқылы сізбен байланысамыз.',
  ],
  'Sign in to order': ['Войти для оформления заказа', 'Тапсырыс беру үшін кіру'],
  'Customer name': ['Имя клиента', 'Клиенттің аты'],
  'Phone not provided': ['Номер не указан', 'Нөмір көрсетілмеген'],
  'Write on WhatsApp': ['Написать в WhatsApp', 'WhatsApp арқылы жазу'],

  Shop: ['Каталог', 'Каталог'],
  About: ['О магазине', 'Дүкен туралы'],
  Contacts: ['Контакты', 'Байланыс'],
  Orders: ['Заказы', 'Тапсырыстар'],
  Admin: ['Управление', 'Басқару'],
  'Sign in': ['Войти', 'Кіру'],
  'Log out': ['Выйти', 'Шығу'],
  'Shopping cart': ['Корзина', 'Себет'],
  Home: ['Главная', 'Басты бет'],
  Address: ['Адрес', 'Мекенжай'],
  'Open 2GIS': ['Открыть в 2ГИС', '2ГИС-те ашу'],
  WhatsApp: ['WhatsApp', 'WhatsApp'],
  'Kaspi shop': ['Магазин на Kaspi.kz', 'Kaspi.kz дүкені'],
  'Almaty, Kazakhstan': ['Алматы, Казахстан', 'Алматы, Қазақстан'],
  'Store address': [
    'Алматы, шоссе Северное кольцо, 7Б/4',
    'Алматы, Солтүстік айналым тасжолы, 7Б/4',
  ],
  'Delivery nationwide': ['Доставка по Казахстану', 'Қазақстан бойынша жеткізу'],
  'Wholesale and retail': ['Оптом и в розницу', 'Көтерме және бөлшек'],
  'Established 2016': ['На рынке с 2016 года', '2016 жылдан бері'],
  'Kitchen & bath': [
    'Сантехника для кухни и ванной',
    'Асүй мен жуынатын бөлмеге арналған сантехника',
  ],
  'Hero title': ['Стиль в каждой детали', 'Әр бөлшектегі стиль'],
  'Hero description': [
    'Смесители, душевые системы и аксессуары для вашего дома. Выберите то, что подходит именно вам.',
    'Үйіңізге арналған араластырғыштар, душ жүйелері және керек-жарақтар. Өзіңізге лайықтысын таңдаңыз.',
  ],
  'Explore collection': ['Перейти в каталог', 'Каталогқа өту'],
  'Find us': ['Как нас найти', 'Бізді қалай табуға болады'],
  'Shop by category': ['Категории товаров', 'Тауар санаттары'],
  'Our essentials': ['Товары в наличии', 'Қолда бар тауарлар'],
  'View all products': ['Смотреть все товары', 'Барлық тауарларды көру'],
  'Kitchen gallery': ['Детали кухонных смесителей', 'Асүй араластырғыштарының бөлшектері'],
  'Gallery note': [
    'Примеры дизайна и конструкции из ассортимента.',
    'Ассортименттегі дизайн мен құрылым үлгілері.',
  ],
  'Photo example': ['Фото категории · пример', 'Санат фотосы · үлгі'],
  'Photo unavailable': ['Фото уточняйте в магазине', 'Фотосын дүкеннен нақтылаңыз'],
  'The collection': ['Каталог сантехники', 'Сантехника каталогы'],
  'Explore our kitchen and bathroom fittings.': [
    'Подберите сантехнику по категории, цвету и наличию.',
    'Сантехниканы санаты, түсі және қолжетімділігі бойынша таңдаңыз.',
  ],
  'Search products': ['Поиск по названию или артикулу', 'Атауы немесе артикулы бойынша іздеу'],
  Featured: ['По умолчанию', 'Әдепкі'],
  'Price: low to high': ['Сначала дешевле', 'Алдымен арзанырақ'],
  'Price: high to low': ['Сначала дороже', 'Алдымен қымбатырақ'],
  All: ['Все', 'Барлығы'],
  Kitchen: ['Кухня', 'Асүй'],
  Bathroom: ['Ванная', 'Жуынатын бөлме'],
  Shower: ['Душевые системы', 'Душ жүйелері'],
  Towel: ['Полотенцесушители', 'Сүлгі кептіргіштер'],
  Drain: ['Душевые трапы', 'Душ траптары'],
  Accessories: ['Аксессуары', 'Керек-жарақтар'],
  Color: ['Цвет', 'Түс'],
  chrome: ['Хром', 'Хром'],
  black: ['Чёрный', 'Қара'],
  satin: ['Сатин', 'Сатин'],
  graphite: ['Графит', 'Графит'],
  gold: ['Золото', 'Алтын'],
  white: ['Белый', 'Ақ'],
  'All colors': ['Все цвета', 'Барлық түстер'],
  'In stock only': ['Только в наличии', 'Тек қолда бар'],
  products: ['товаров', 'тауар'],
  'In stock': ['В наличии', 'Қолда бар'],
  'Out of stock': ['Нет в наличии', 'Қолда жоқ'],
  pcs: ['шт.', 'дана'],
  'Contact store': ['Уточнить в WhatsApp', 'WhatsApp арқылы нақтылау'],
  'Add to cart': ['В корзину', 'Себетке қосу'],
  'Added to bag': ['Добавлено в корзину', 'Себетке қосылды'],
  'Price on request': ['Цена по запросу', 'Бағасы сұрау бойынша'],
  'No matching products': ['Товары не найдены', 'Тауарлар табылмады'],
  Previous: ['Назад', 'Артқа'],
  Next: ['Далее', 'Келесі'],
  'Back to collection': ['← В каталог', '← Каталогқа'],
  Finish: ['Покрытие / артикул', 'Қаптама / артикул'],
  Availability: ['Наличие', 'Қолжетімділік'],
  'View shopping cart →': ['Перейти в корзину', 'Себетке өту'],
  'Live warehouse balance · ATLANT -1. Final availability is checked at checkout.': [
    'Остатки склада ATLANT -1. При заказе наличие проверяется повторно.',
    'ATLANT -1 қоймасындағы қалдық. Тапсырыс кезінде қолжетімділік қайта тексеріледі.',
  ],
  'Loading...': ['Загрузка…', 'Жүктелуде…'],
  'Try again': ['Повторить', 'Қайталау'],
  'Catalog management': ['Управление каталогом', 'Каталогты басқару'],
  'Administrator dashboard': ['Панель администратора', 'Әкімші панелі'],
  '+ Add product': ['+ Добавить товар', '+ Тауар қосу'],
  Products: ['Товары', 'Тауарлар'],
  'Units in stock': ['Единиц на складе', 'Қоймадағы бірліктер'],
  Product: ['Товар', 'Тауар'],
  Category: ['Категория', 'Санат'],
  Price: ['Цена', 'Баға'],
  Stock: ['Остаток', 'Қалдық'],
  Actions: ['Действия', 'Әрекеттер'],
  'Read-only': ['Только чтение', 'Тек оқу'],
  Edit: ['Изменить', 'Өзгерту'],
  Delete: ['Удалить', 'Жою'],
  'Delete this product?': ['Удалить товар?', 'Тауарды жою керек пе?'],
  'Product deleted': ['Товар удалён', 'Тауар жойылды'],
  'Product created': ['Товар добавлен', 'Тауар қосылды'],
  'Product updated': ['Товар обновлён', 'Тауар жаңартылды'],
  'Add new product': ['Добавить товар', 'Тауар қосу'],
  'Edit product': ['Редактировать товар', 'Тауарды өңдеу'],
  'Product name': ['Название товара', 'Тауар атауы'],
  'Price (₸)': ['Цена (₸)', 'Баға (₸)'],
  Description: ['Описание', 'Сипаттама'],
  'Product photo': ['Фото товара', 'Тауар фотосы'],
  'Save product': ['Сохранить товар', 'Тауарды сақтау'],
  'Enter product name': ['Введите название', 'Атауын енгізіңіз'],
  'Maximum 120 characters': ['Не более 120 символов', '120 таңбадан аспауы керек'],
  'Enter finish': ['Введите покрытие', 'Қаптаманы енгізіңіз'],
  'Enter description': ['Введите описание', 'Сипаттаманы енгізіңіз'],
  'Welcome back.': ['С возвращением!', 'Қош келдіңіз!'],
  'Sign in to your Gramont account.': [
    'Войдите в аккаунт Gramont.',
    'Gramont аккаунтыңызға кіріңіз.',
  ],
  Email: ['Электронная почта', 'Электрондық пошта'],
  Password: ['Пароль', 'Құпиясөз'],
  'Enter a valid email': ['Введите корректный email', 'Дұрыс email енгізіңіз'],
  'Enter password': ['Введите пароль', 'Құпиясөз енгізіңіз'],
  'New here?': ['Впервые у нас?', 'Алғаш рет келдіңіз бе?'],
  'Create account': ['Создать аккаунт', 'Аккаунт ашу'],
  'Create your account.': ['Создайте аккаунт', 'Аккаунт ашыңыз'],
  'Save time when you shop with Gramont.': [
    'Сохраните свои заказы в личном кабинете.',
    'Тапсырыстарыңызды жеке кабинетте сақтаңыз.',
  ],
  'Full name': ['Имя и фамилия', 'Аты-жөні'],
  'Enter name': ['Введите имя', 'Атыңызды енгізіңіз'],
  'At least 8 characters': ['Минимум 8 символов', 'Кемінде 8 таңба'],
  'Already registered?': ['Уже есть аккаунт?', 'Аккаунтыңыз бар ма?'],
  'My account': ['Личный кабинет', 'Жеке кабинет'],
  'Manage your Gramont account.': [
    'Управляйте аккаунтом Gramont.',
    'Gramont аккаунтыңызды басқарыңыз.',
  ],
  'View orders →': ['Мои заказы', 'Тапсырыстарым'],
  'Manage catalog →': ['Управление каталогом', 'Каталогты басқару'],
  admin: ['Администратор', 'Әкімші'],
  customer: ['Покупатель', 'Сатып алушы'],
  'Page not found': ['Страница не найдена', 'Бет табылмады'],
  "We couldn't find the page you requested.": [
    'Запрашиваемая страница не существует.',
    'Іздеген бетіңіз жоқ.',
  ],
  'Return home': ['На главную', 'Басты бетке'],
  items: ['товаров', 'тауар'],
  'Your cart is empty': ['Корзина пуста', 'Себет бос'],
  'Shop collection': ['Перейти в каталог', 'Каталогқа өту'],
  Remove: ['Удалить', 'Жою'],
  'Order summary': ['Сумма заказа', 'Тапсырыс сомасы'],
  Subtotal: ['Итого', 'Барлығы'],
  'Live catalog mode: checkout is currently paused.': [
    'Оформление заказов временно отключено.',
    'Тапсырыс беру уақытша өшірілді.',
  ],
  'Kaspi Pay: reserve your order and pay using the QR or link. Payment is verified manually.': [
    'Зарезервируйте заказ и оплатите по QR или ссылке. Оплата проверяется вручную.',
    'Тапсырысты резервтеп, QR немесе сілтеме арқылы төлеңіз. Төлем қолмен тексеріледі.',
  ],
  'No online payment will be collected.': [
    'Оплата онлайн не взимается.',
    'Онлайн төлем алынбайды.',
  ],
  'Sign in as a customer to place orders.': [
    'Войдите как покупатель, чтобы оформить заказ.',
    'Тапсырыс беру үшін сатып алушы ретінде кіріңіз.',
  ],
  'Continue to Kaspi payment': ['Перейти к оплате Kaspi', 'Kaspi төлеміне өту'],
  'Place order': ['Оформить заказ', 'Тапсырыс беру'],
  'Order reserved. Complete payment in Orders.': [
    'Заказ зарезервирован. Оплатите его в разделе заказов.',
    'Тапсырыс резервтелді. Тапсырыстар бөлімінде төлеңіз.',
  ],
  'Order submitted for review.': ['Заказ отправлен на проверку.', 'Тапсырыс тексеруге жіберілді.'],
  'Order placed': ['Заказ оформлен', 'Тапсырыс берілді'],
  'All orders': ['Все заказы', 'Барлық тапсырыс'],
  'My orders': ['Мои заказы', 'Тапсырыстарым'],
  'No orders yet': ['Заказов пока нет', 'Тапсырыстар әлі жоқ'],
  'Order #': ['Заказ №', 'Тапсырыс №'],
  'Total:': ['Итого:', 'Жалпы:'],
  'Manual order': ['Заказ на проверку', 'Тексерілетін тапсырыс'],
  'Demo order': ['Демо-заказ', 'Демо тапсырыс'],
  Paid: ['Оплачен', 'Төленді'],
  Placed: ['Оформлен', 'Рәсімделді'],
  Fulfilled: ['Выполнен', 'Орындалды'],
  Cancelled: ['Отменён', 'Бас тартылды'],
  'Awaiting payment': ['Ожидает оплаты', 'Төлем күтілуде'],
  'Awaiting review': ['На проверке', 'Тексерілуде'],
  'Pay with Kaspi': ['Оплата через Kaspi', 'Kaspi арқылы төлеу'],
  'Open Kaspi Pay →': ['Открыть Kaspi Pay', 'Kaspi Pay ашу'],
  'Pay instruction': [
    'Введите точную сумму и укажите номер заказа в комментарии. Магазин подтвердит платеж после проверки.',
    'Нақты соманы енгізіп, түсініктемеде тапсырыс нөмірін көрсетіңіз. Дүкен төлемді тексерген соң растайды.',
  ],
  'Manual payment verification': ['Проверка оплаты вручную', 'Төлемді қолмен тексеру'],
  'Check the real transaction in Kaspi Pay before confirming. Do not confirm solely based on a screenshot.':
    [
      'Проверьте реальную транзакцию в Kaspi Pay. Не подтверждайте оплату только по скриншоту.',
      'Kaspi Pay жүйесіндегі нақты транзакцияны тексеріңіз. Тек скриншот бойынша растамаңыз.',
    ],
  'Verified transaction reference': [
    'Номер подтверждённой транзакции',
    'Расталған транзакция нөмірі',
  ],
  'Enter reference': ['Введите номер транзакции', 'Транзакция нөмірін енгізіңіз'],
  'Verified payment amount (₸)': ['Подтверждённая сумма (₸)', 'Расталған сома (₸)'],
  'Enter exact amount': ['Введите точную сумму', 'Нақты соманы енгізіңіз'],
  'Confirm verified payment': ['Подтвердить оплату', 'Төлемді растау'],
  'Only cancel after checking that no payment was received.': [
    'Отменяйте только после проверки отсутствия оплаты.',
    'Төлем түспегенін тексерген соң ғана бас тартыңыз.',
  ],
  'Cancel unpaid order': ['Отменить неоплаченный заказ', 'Төленбеген тапсырыстан бас тарту'],
  'Warehouse fulfillment': ['Выдача со склада', 'Қоймадан беру'],
  'Record the actual sale or movement in Paloma365 first. The site does not write to Paloma.': [
    'Сначала проведите продажу или списание в Paloma365. Сайт не изменяет склад напрямую.',
    'Алдымен Paloma365 жүйесінде сатуды немесе есептен шығаруды жүргізіңіз. Сайт қойманы тікелей өзгертпейді.',
  ],
  'Have you recorded the warehouse movement in Paloma365?': [
    'Движение товара проведено в Paloma365?',
    'Тауар қозғалысы Paloma365 жүйесінде тіркелді ме?',
  ],
  'Mark fulfilled': ['Отметить выполненным', 'Орындалды деп белгілеу'],
  'Cancel this unfulfilled order?': ['Отменить этот заказ?', 'Бұл тапсырыстан бас тарту керек пе?'],
  'Cancel order': ['Отменить заказ', 'Тапсырыстан бас тарту'],
  'Payment confirmed manually': ['Оплата подтверждена вручную', 'Төлем қолмен расталды'],
  'Order cancelled; local stock released': [
    'Заказ отменён, резерв снят',
    'Тапсырыстан бас тартылды, резерв босатылды',
  ],
  'Order fulfilled': ['Заказ выполнен', 'Тапсырыс орындалды'],
  'About title': [
    'Сантехника для вашего дома с 2016 года',
    '2016 жылдан бері үйіңізге арналған сантехника',
  ],
  'About intro': [
    'Gramont — магазин сантехники в Алматы. Смесители для кухни и ванной, душевые системы, трапы и аксессуары для ремонта и обустройства дома.',
    'Gramont — Алматыдағы сантехника дүкені. Асүй мен жуынатын бөлме араластырғыштары, душ жүйелері, траптар және үйді жабдықтауға арналған керек-жарақтар.',
  ],
  'About detail': [
    'Выбирайте товары онлайн, уточняйте наличие и получайте консультацию через WhatsApp.',
    'Тауарды онлайн таңдап, қолжетімділігін нақтылап, WhatsApp арқылы кеңес алыңыз.',
  ],
  'Visit store': ['Посетите наш магазин', 'Дүкенімізге келіңіз'],
  'Contact description': [
    'Поможем с выбором товара, цветом и комплектацией.',
    'Тауарды, түсін және жиынтығын таңдауға көмектесеміз.',
  ],
  'Incorrect email or password': ['Неверная почта или пароль', 'Email немесе құпиясөз қате'],
  'Please sign in': ['Войдите в аккаунт', 'Аккаунтқа кіріңіз'],
  'Not enough stock. Update your cart.': [
    'Недостаточно товара. Обновите корзину.',
    'Тауар жеткіліксіз. Себетті жаңартыңыз.',
  ],
  'Connection error. Try again.': [
    'Ошибка соединения. Повторите попытку.',
    'Байланыс қатесі. Қайта көріңіз.',
  ],
  'Request timed out. Try again.': [
    'Время запроса истекло. Повторите.',
    'Сұрау уақыты аяқталды. Қайталаңыз.',
  ],
  'Paloma365 is temporarily unavailable. Please try again.': [
    'Paloma365 временно недоступна. Повторите.',
    'Paloma365 уақытша қолжетімсіз. Қайталаңыз.',
  ],
  'Server error': ['Ошибка сервера', 'Сервер қатесі'],
  'Product not found': ['Товар не найден', 'Тауар табылмады'],
  'Email already registered': ['Почта уже зарегистрирована', 'Email бұрын тіркелген'],
}
Object.assign(strings, {
  'Session expired. Please sign in again.': [
    'Сессия истекла. Войдите снова.',
    'Сеанс аяқталды. Қайта кіріңіз.',
  ],
  'Administrator access required': ['Требуются права администратора', 'Әкімші рұқсаты қажет'],
  'Paloma catalog is read-only.': [
    'Каталог Paloma доступен только для просмотра.',
    'Paloma каталогын тек көруге болады.',
  ],
  'Paloma catalog is read-only; edit products in Paloma365.': [
    'Изменяйте товары в Paloma365.',
    'Тауарларды Paloma365 жүйесінде өзгертіңіз.',
  ],
  'Use a customer account to order': [
    'Для заказа войдите как покупатель.',
    'Тапсырыс үшін сатып алушы ретінде кіріңіз.',
  ],
  'Cart belongs to a different inventory mode. Clear it and add products again.': [
    'Очистите корзину и добавьте товары заново.',
    'Себетті тазалап, тауарларды қайта қосыңыз.',
  ],
  'Live catalog checkout is disabled. Verify retail prices and enable checkout first.': [
    'Оформление заказов пока отключено.',
    'Тапсырыс беру әзірге өшірулі.',
  ],
  'Invalid quantity': ['Некорректное количество', 'Саны дұрыс емес'],
  'Invalid price, stock or photo': [
    'Проверьте цену, остаток и фото.',
    'Бағаны, қалдықты және фотоны тексеріңіз.',
  ],
  'Invalid category': ['Некорректная категория', 'Санат дұрыс емес'],
  'Please complete product fields': ['Заполните поля товара.', 'Тауар өрістерін толтырыңыз.'],
  'Provide name, valid email and password (8–128 characters)': [
    'Введите имя, корректную почту и пароль (8–128 символов).',
    'Атыңызды, дұрыс email және құпиясөзді енгізіңіз (8–128 таңба).',
  ],
  'Order not found': ['Заказ не найден', 'Тапсырыс табылмады'],
  'Order status changed': ['Статус заказа изменился.', 'Тапсырыс күйі өзгерді.'],
  'Payment reference already used': [
    'Номер транзакции уже использован',
    'Транзакция нөмірі қолданылған',
  ],
  'Enter the verified payment reference and exact order amount': [
    'Введите подтверждённый номер и точную сумму заказа.',
    'Расталған нөмір мен тапсырыстың нақты сомасын енгізіңіз.',
  ],
  'Cart is empty or too large': [
    'Корзина пуста или превышен лимит.',
    'Себет бос немесе шектен асты.',
  ],
  'Paloma365 returned an error. Please check API access.': [
    'Ошибка доступа к Paloma365.',
    'Paloma365 қолжетімділік қатесі.',
  ],
  'Product reserved by an unpaid order': [
    'Товар зарезервирован неоплаченным заказом.',
    'Тауар төленбеген тапсырысқа резервтелген.',
  ],
  'Unexpected Paloma stock format.': [
    'Не удалось прочитать остатки Paloma365.',
    'Paloma365 қалдықтарын оқу мүмкін болмады.',
  ],
})
Object.assign(strings, {
  'Choose a finish': ['Выберите покрытие', 'Қаптаманы таңдаңыз'],
  'Finish note': [
    'Одна модель выпускается в нескольких покрытиях. Начните с того, что подходит к вашей кухне или ванной.',
    'Бір модель бірнеше қаптамада шығарылады. Асүйіңізге немесе ваннаңызға лайықтысынан бастаңыз.',
  ],
  'Measure before you buy': [
    'Проверьте размеры до покупки',
    'Сатып алмас бұрын өлшемін тексеріңіз',
  ],
  'Measure note': [
    'Размеры кухонного смесителя с фото. Сравните их со своей мойкой и полкой над ней.',
    'Фотодағы асүй араластырғышының өлшемдері. Оларды раковинаңызбен және үстіндегі сөремен салыстырыңыз.',
  ],
  'Total height': ['Общая высота', 'Жалпы биіктігі'],
  'Spout reach': ['Вылет излива', 'Шүмектің ұзындығы'],
  'Clearance under spout': ['Высота до излива', 'Шүмекке дейінгі биіктік'],
  mm: ['мм', 'мм'],
  'Reset filters': ['Сбросить фильтры', 'Сүзгілерді тазалау'],
  Sort: ['Сортировка', 'Сұрыптау'],
  Language: ['Язык', 'Тіл'],
  'Photos show the category, not the exact model.': [
    'Фото показывают категорию, а не точную модель.',
    'Фотолар нақты модельді емес, санатты көрсетеді.',
  ],
  'Stock from Paloma365, warehouse ATLANT -1': [
    'Остатки из Paloma365, склад ATLANT -1',
    'Қалдықтар Paloma365 жүйесінен, ATLANT -1 қоймасы',
  ],
  'Products and stock come from Paloma365. Edit them there, then refresh this page.': [
    'Товары и остатки приходят из Paloma365. Меняйте их там, затем обновите список здесь.',
    'Тауарлар мен қалдықтар Paloma365 жүйесінен келеді. Сол жерде өзгертіп, тізімді осында жаңартыңыз.',
  ],
  'Refresh list': ['Обновить список', 'Тізімді жаңарту'],
})
// Most keys are already English text. Only short technical keys need an English value here.
const english = {
  'Store address': '7B/4 Severnoe Koltso highway, Almaty',
  'Hero title': 'Style in every detail',
  'Hero description':
    'Mixers, shower systems and accessories for your home. Choose what suits you.',
  Shop: 'Catalog',
  Admin: 'Manage',
  'The collection': 'Bathroom and kitchen fittings',
  'Our essentials': 'In stock now',
  'Photo example': 'Category photo, for reference',
  'Photo unavailable': 'Ask the store for a photo',
  Towel: 'Towel warmers',
  Drain: 'Shower drains',
  Shower: 'Shower systems',
  Finish: 'Finish / article',
  chrome: 'Chrome',
  black: 'Black',
  satin: 'Satin',
  graphite: 'Graphite',
  gold: 'Gold',
  white: 'White',
  'Contact store': 'Ask on WhatsApp',
  'Contact description': 'We will help you choose the product, colour and parts.',
  'About title': 'Fittings for your home since 2016',
  'About intro':
    'Gramont is a plumbing store in Almaty. We sell kitchen and bathroom mixers, shower systems, drains and accessories.',
  'About detail': 'Browse online, check availability and get advice on WhatsApp.',
  'Visit store': 'Visit our store',
  'Established 2016': 'In business since 2016',
  'Order #': 'Order No. ',
  'Manual order': 'Order for review',
  admin: 'Administrator',
  customer: 'Customer',
  'Open 2GIS': 'Open in 2GIS',
  'Kaspi shop': 'Kaspi.kz store',
  'Pay instruction':
    'Enter the exact total and put the order number in the comment. The store confirms the payment after checking it.',
  'Finish note':
    'One model comes in several finishes. Start with the one that suits your kitchen or bathroom.',
  'Measure note':
    'Dimensions of the kitchen mixer in the photo. Compare them with your sink and the shelf above it.',
}
export function t(key) {
  if (language.value === 'en') return english[key] ?? String(key).replace(/ →$/, '')
  return strings[key]?.[language.value === 'kk' ? 1 : 0] ?? key
}
const itemForms = {
  ru: { one: 'товар', few: 'товара', many: 'товаров', other: 'товара' },
  kk: { other: 'тауар' },
  en: { one: 'item', other: 'items' },
}
export function itemCount(n) {
  const forms = itemForms[language.value]
  return n + ' ' + (forms[new Intl.PluralRules(language.value).select(n)] ?? forms.other)
}
const demoNames = {
  'Kitchen Mixer': ['Кухонный смеситель', 'Асүй араластырғышы'],
  'Basin Mixer': ['Смеситель для раковины', 'Қолжуғыш араластырғышы'],
  'Rain Shower 3-in-1': ['Тропический душ 3 в 1', '3-і 1-де тропикалық душ'],
  'Linear Shower Drain 50 cm': ['Душевой трап 50 см', 'Душ трапы 50 см'],
  'Hygienic Shower': ['Гигиенический душ', 'Гигиеналық душ'],
  'Towel Warmer 120 cm': ['Полотенцесушитель 120 см', 'Сүлгі кептіргіш 120 см'],
}
// Paloma sends Russian names. The article number stays unchanged in every language.
const nameParts = [
  [/трап для душа/gi, 'душ трапы', 'shower drain'],
  [/смеситель для кухни/gi, 'асүй араластырғышы', 'kitchen mixer'],
  [/смеситель для ванны/gi, 'ванна араластырғышы', 'bath mixer'],
  [/смеситель для раковины/gi, 'қолжуғыш араластырғышы', 'basin mixer'],
  [/смеситель/gi, 'араластырғыш', 'mixer'],
  [/полотенцесушитель/gi, 'сүлгі кептіргіш', 'towel warmer'],
  [/тропический душ/gi, 'тропикалық душ', 'rain shower'],
  [/гигиенический душ/gi, 'гигиеналық душ', 'hygienic shower'],
]
function nameIn(name, lang) {
  const text = String(name || '')
  if (demoNames[text]) return lang === 'en' ? text : demoNames[text][lang === 'kk' ? 1 : 0]
  if (lang === 'ru') return text
  return nameParts.reduce(
    (result, [pattern, kk, en]) => result.replace(pattern, lang === 'kk' ? kk : en),
    text,
  )
}
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1)
export function productName(name) {
  return capitalize(nameIn(name, language.value))
}
// Every name a customer may type for this product, whatever language the page is in.
export function productNames(name) {
  return languages.map((l) => nameIn(name, l.key))
}
export function translations(key) {
  return [key, english[key], ...(strings[key] || [])].filter(Boolean)
}
export function useLocale() {
  return { language, languages, t, productName }
}
