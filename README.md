# Амир Шамсутдинов

Разрабатываю сайты, магазины и игры по индивидуальным запросам. Для поддержки клиентов настрою Telegram-бота или ИИ-помощника.

**[Открыть портфолио в браузере](https://notbadexclusive.github.io/portfolio/)** · [Скачать все семь демо одним файлом](https://github.com/notbadexclusive/portfolio/releases/latest/download/Portfolio.html)

Нажмите на обложку, чтобы попробовать проект. Обсудить задачу можно [в Telegram](https://t.me/NotBadExclusive) или [по почте](mailto:notbadexclusive@gmail.com).

| Exclusive PC · Магазин комплектующих | Гид по Ташкенту |
| --- | --- |
| [![Каталог с фильтрами и корзиной](store/desktop.png)](https://notbadexclusive.github.io/portfolio/store/) | [![Городские прогулки](explorer/desktop.png)](https://notbadexclusive.github.io/portfolio/explorer/) |
| **Заявки в поддержку** | **Учёт расходов** |
| [![Очередь Relay](servicedesk/desktop.png)](https://notbadexclusive.github.io/portfolio/servicedesk/) | [![Графики расходов](budget/desktop.png)](https://notbadexclusive.github.io/portfolio/budget/) |
| **Искра** | **Звездопад** |
| [![Головоломка](games/spark-desktop.png)](https://notbadexclusive.github.io/portfolio/games/#spark) | [![Аркада](games/stars-desktop.png)](https://notbadexclusive.github.io/portfolio/games/#stars) |

**Пенобой / Suds & Destroy** — [играть](https://notbadexclusive.github.io/portfolio/penoboy/) · [о проекте](penoboy/README.md)

## Что попробовать

| Мобильный вид | Задача | Исходники и описание |
| --- | --- | --- |
| [Exclusive PC](store/mobile.png) | Подобрать монитор к готовому ПК и скачать смету | [store](store/) |
| [Гид по Ташкенту](explorer/mobile.png) | Пешие и автомобильные маршруты, история мест, рынки, магазины и парковки | [explorer](explorer/) |
| [Relay](servicedesk/mobile.png) | Создать заявку и перевести её в работу | [servicedesk](servicedesk/) |
| [Budget Lens](budget/mobile.png) | Добавить расход, выгрузить и загрузить CSV | [budget](budget/) |
| [Искра](games/spark-mobile.png) | Подключить все клетки к источнику | [games](games/) |
| [Звездопад](games/stars-mobile.png) | Поймать 12 звёзд и обойти астероиды | [games](games/) |

[Чат поддержки](portfolio.js) готовит черновик заявки для Relay. В браузере диалог работает по кнопкам. В папке [bot](bot/) лежит версия для Telegram с автономным примером и тестами.

## Как устроен проект

В корне находятся главная страница, [стили](portfolio.css) и [сценарий чата и фильтров](portfolio.js). В папках веб-проектов находятся страницы, описания и тесты. Пример Telegram-бота запускается отдельно на Node.js. Всё работает на HTML, CSS и JavaScript без сборки. Для локального просмотра скачайте архив репозитория, распакуйте и откройте `index.html`.

На компьютере с Node.js 24 из корня проекта выполните

```sh
node --test store/test.cjs store/kit.test.cjs explorer/test.cjs servicedesk/test.cjs budget/test.cjs games/test.cjs bot/test.cjs
```

Магазин не принимает заказы. Заявки, прогулки и расходы хранятся в браузере, если доступно локальное хранилище. Используйте вымышленные данные. Сброс, сохранение и экспорт работают в пределах конкретного примера.

## Фотографии и лицензии

Фотографии взяты с Unsplash и Wikimedia Commons. Авторы, ссылки и лицензии перечислены внизу страниц каталога и гида. На обложке кадрированные снимки [Jack B](https://unsplash.com/photos/black-flat-screen-computer-monitor-turned-on-displaying-desktop-fewhfXbCUzI) с [Unsplash](https://unsplash.com/license) и [Chris Shervey](https://commons.wikimedia.org/wiki/File:Chorsu_Bazaar%2C_Tashkent.jpg) по [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
