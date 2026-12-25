# Tonix

Дневник домашних тренировок с гантелями: подходы, серия тренировок и нагрузка на мышцы.
Данные хранятся в браузере и, если подключить, в файле `Tonix/tonix.json` на твоём Google Drive. Своего сервера нет.

## Запуск

Нужен Node.js 24.

```sh
npm install
npm run dev      # http://127.0.0.1:5173
npm test         # серия, объём, нагрузка на мышцы
npm run build    # проверка типов и сборка в dist/
```

## Деплой на GitHub Pages

1. Создай пустой репозиторий на GitHub и отправь в него проект:

   ```sh
   git init -b main
   git add .
   git commit -m "Tonix"
   git remote add origin https://github.com/<логин>/<репозиторий>.git
   git push -u origin main
   ```

2. В репозитории открой **Settings → Pages** и в поле **Source** выбери **GitHub Actions**.
3. Если первый запуск успел упасть, открой **Actions → Deploy** и нажми **Run workflow**.

Дальше сайт обновляется сам при каждом пуше в `main`. Адрес: `https://<логин>.github.io/<репозиторий>/`.

## Google Drive

Настраивается один раз в [Google Cloud Console](https://console.cloud.google.com/):

1. Создай проект и включи в нём [Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com).
2. Открой [Google Auth Platform](https://console.cloud.google.com/auth/overview), заполни название и почту, тип аудитории — **External**.
3. В **Data Access** добавь доступ `https://www.googleapis.com/auth/drive.file`: приложение видит только свои файлы.
4. В **Audience** добавь свою почту в **Test users**. Чтобы входить мог кто угодно, заполни в **Branding** адрес сайта и политики (`https://<логин>.github.io/<репозиторий>/privacy.html`, текст в `public/privacy.html`), затем в **Audience** нажми **Publish app**.
5. В **Clients** создай клиент типа **Web application**. В **Authorized JavaScript origins** добавь адреса без пути и без `/` на конце:
   - `https://<логин>.github.io`
   - `http://127.0.0.1:5173`
6. Скопируй Client ID в `.env` и отправь изменения в `main`. Client secret не нужен, в репозиторий его не клади.

Затем в приложении: **Настройки → Google Drive → Подключить**. Без Client ID этого раздела нет.

Вход действует около часа, потом приложение попросит нажать кнопку ещё раз: без своего сервера Google не выдаёт долгий доступ. До этого записи копятся в браузере.

Записи с разных устройств складываются. Если план или гантели меняли в двух местах, остаётся последняя правка. Тема у каждого устройства своя.

Новый вид активности — это новый раздел в `AppState` (`src/state.tsx`) и правило его объединения в `src/lib/merge.ts`. Старые версии приложения сохраняют незнакомые разделы файла.

## Как считается

- **Вес** — одной гантели. Две по 10 кг на 10 повторений дают 100 кг объёма.
- **Серия** растёт за каждый день с завершённой тренировкой. Дни отдыха её не рвут, пропуск дня по расписанию сбрасывает.
- **Нагрузка на мышцы**: основная группа упражнения получает весь объём, вспомогательные — половину. 100% у самой нагруженной группы за период.

Тренировки, упражнения, подходы и дни задаются в настройках приложения. Новый план действует с сегодняшнего дня и не меняет уже набранную серию.
Стартовые тренировки лежат в `src/state.tsx`, встроенные упражнения — в `src/data/exercises.ts`.

## Рисунки упражнений

Автор — [Everkinetic](https://github.com/everkinetic/data), лицензия [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.ru). Жим стоя взят с [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Dumbbell_shoulder_press_1.svg), лицензия [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.ru). Белый фон убран. Указание автора в приложении убирать нельзя: этого требует лицензия.
