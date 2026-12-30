# Амир Шамсутдинов

**[Скачать все шесть демо одним файлом](https://github.com/notbadexclusive/portfolio/releases/download/v1.0.0/Portfolio.html)**

Скачайте Portfolio.html, откройте в браузере и выберите проект. Установка и доступ в интернет не нужны. Есть вопрос или похожая задача? [Напишите в Telegram](https://t.me/NotBadExclusive) или [по почте](mailto:notbadexclusive@gmail.com).

| Магазин наушников | Гид по Ташкенту |
| --- | --- |
| [![Каталог с фильтрами и корзиной](store/desktop.png)](store/desktop.png) | [![Городские прогулки](explorer/desktop.png)](explorer/desktop.png) |
| **Заявки в поддержку** | **Учёт расходов** |
| [![Очередь Relay](servicedesk/desktop.png)](servicedesk/desktop.png) | [![Графики расходов](budget/desktop.png)](budget/desktop.png) |
| **Искра** | **Звездопад** |
| [![Головоломка](games/spark-desktop.png)](games/spark-desktop.png) | [![Аркада](games/stars-desktop.png)](games/stars-desktop.png) |

## Что попробовать

| Мобильный вид | Задача | Исходники и описание |
| --- | --- | --- |
| [Такт](store/mobile.png) | Отфильтровать наушники, изменить количество в корзине | [store](store/) |
| [Ташкент пешком](explorer/mobile.png) | Составить маршрут и изменить порядок прогулок | [explorer](explorer/) |
| [Relay](servicedesk/mobile.png) | Создать заявку и перевести её в работу | [servicedesk](servicedesk/) |
| [Budget Lens](budget/mobile.png) | Добавить расход, выгрузить и загрузить CSV | [budget](budget/) |
| [Искра](games/spark-mobile.png) | Подключить все клетки к источнику | [games](games/) |
| [Звездопад](games/stars-mobile.png) | Поймать 12 звёзд и обойти астероиды | [games](games/) |

[Чат поддержки](portfolio.js) готовит черновик заявки для Relay. Это пример диалога по кнопкам. Внешние сервисы, Telegram и языковые модели к нему не подключены.

## Как устроен проект

В корне находятся главная страница, [стили](portfolio.css) и [сценарий чата и фильтров](portfolio.js). В каждой папке проекта есть своя страница, описание и тесты. Всё работает на HTML, CSS и JavaScript без сборки. Для локального просмотра скачайте архив репозитория, распакуйте и откройте `index.html`.

На компьютере с Node.js 24 из корня проекта выполните

```sh
node --test store/test.cjs explorer/test.cjs servicedesk/test.cjs budget/test.cjs games/test.cjs
```

Магазин не принимает заказы. Заявки, прогулки и расходы хранятся в браузере, если доступно локальное хранилище. Используйте вымышленные данные. Сброс, сохранение и экспорт работают в пределах конкретного примера.

## Авторство

Я выбираю задачи и оцениваю результат. В работе использую Codex и Claude. Код, интерфейсы и проверки подготовлены с помощью ИИ. Это учебные работы.

Фотографии взяты с Unsplash и Wikimedia Commons. Авторы, ссылки и лицензии перечислены внизу страниц каталога и гида. На обложке кадрированные снимки [C D-X](https://unsplash.com/photos/wireless-headphones-with-yellow-background-oBI4NBP2Lhg) с [Unsplash](https://unsplash.com/license) и [Chris Shervey](https://commons.wikimedia.org/wiki/File:Chorsu_Bazaar%2C_Tashkent.jpg) по [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
