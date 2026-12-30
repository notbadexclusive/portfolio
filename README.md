# Амир Шамсутдинов

**[Открыть портфолио →](https://notbadexclusive.github.io/portfolio/)**

Сайты, сервисы и две игры. Любой пример можно открыть на компьютере или телефоне без регистрации. Чтобы обсудить похожий проект, [напишите в Telegram](https://t.me/NotBadExclusive) или [по почте](mailto:notbadexclusive@gmail.com).

[![Обложки магазина наушников и гида по Ташкенту](desktop.png)](https://notbadexclusive.github.io/portfolio/)

## Что попробовать

| Открыть демо | Задача | Исходники и описание |
| --- | --- | --- |
| [Такт](https://notbadexclusive.github.io/portfolio/store/) | Отфильтровать наушники, изменить количество в корзине | [store](store/) |
| [Ташкент пешком](https://notbadexclusive.github.io/portfolio/explorer/) | Составить маршрут и изменить порядок прогулок | [explorer](explorer/) |
| [Relay](https://notbadexclusive.github.io/portfolio/servicedesk/) | Создать заявку и перевести её в работу | [servicedesk](servicedesk/) |
| [Budget Lens](https://notbadexclusive.github.io/portfolio/budget/) | Добавить расход, выгрузить и загрузить CSV | [budget](budget/) |
| [Искра](https://notbadexclusive.github.io/portfolio/games/#spark) | Подключить все клетки к источнику | [games](games/) |
| [Звездопад](https://notbadexclusive.github.io/portfolio/games/#stars) | Поймать 12 звёзд и обойти астероиды | [games](games/) |

[Чат поддержки](https://notbadexclusive.github.io/portfolio/#assistant) готовит черновик заявки для Relay. Это пример диалога по кнопкам. Внешние сервисы, Telegram и языковые модели к нему не подключены.

## Как устроен проект

В корне находятся главная страница, [стили](portfolio.css) и [сценарий чата и фильтров](portfolio.js). В каждой папке проекта есть своя страница, описание и тесты. Всё работает на HTML, CSS и JavaScript без сборки. Для локального просмотра скачайте архив репозитория, распакуйте и откройте `index.html`.

На компьютере с Node.js 24 из корня проекта выполните

```sh
node --test store/test.cjs explorer/test.cjs servicedesk/test.cjs budget/test.cjs games/test.cjs
```

Магазин не принимает заказы. Заявки, прогулки и расходы хранятся в браузере, если доступно локальное хранилище. Используйте вымышленные данные. Сброс, сохранение и экспорт работают в пределах конкретного примера.

## Авторство

Я выбираю задачи и оцениваю результат. В работе использую Codex и Claude. Код, интерфейсы и проверки подготовлены с помощью ИИ. Это учебные работы.

Фотографии взяты с Unsplash и Wikimedia Commons. Авторы, ссылки и лицензии перечислены внизу [каталога](https://notbadexclusive.github.io/portfolio/store/) и [гида](https://notbadexclusive.github.io/portfolio/explorer/). На обложке кадрированные снимки [C D-X](https://unsplash.com/photos/wireless-headphones-with-yellow-background-oBI4NBP2Lhg) с [Unsplash](https://unsplash.com/license) и [Chris Shervey](https://commons.wikimedia.org/wiki/File:Chorsu_Bazaar%2C_Tashkent.jpg) по [CC BY 2.0](https://creativecommons.org/licenses/by/2.0/).
