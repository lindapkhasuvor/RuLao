# Библиотека учебных компонентов
Использовать действующие общие CSS/JS; не создавать дубликаты в каждом уроке. Правила приёмки — LEARNING_UI_STANDARD.md.
| Компонент | Назначение | Реализация |
|---|---|---|
| .rl-pdf-section | Смысловой раздел | approved-theory.css |
| .rl-study-phrase | Lao / транскрипция / перевод | course-base.css |
| .rl-letter-name-grid / .rl-letter-name-tile | Названия букв, повторение | approved-theory.css |
| .rl-native-letter-card | Буква, ассоциация, звук | approved-theory.css |
| .rl-illustrated-word | Слово с картинкой | course-base.css |
| .rl-reading-examples | Пары слогов | course-base.css |
| .rl-concept-card | Краткое определение | approved-theory.css |
| .rl-approved-tone-card / .rl-tone-print | Тоновые графики | lesson-print.css |
| .rl-rule-box / .rl-reference-box | Правило и справка | course-base.css, brand.css |
| .rl-responsive-table / .rl-reading-table | Таблица | course-base.css, approved-theory.css |
| .rl-dialogue / .rl-phrase-speaker | Диалог | course-base.css |
| .rl-quiz / .q / .feedback | Практика | practice-v4.js, course-base.css |
| .rl-lao-choice | Петлевой шрифт в выборе ответа | course-base.css, practice-v4.js |
| .rl-writing-line / .rl-letter-sample | Образец письма | lesson-print.css |
| .rl-finish / .rl-mark | Итоги и прогресс | course.js |
| .rl-jump | Якоря | course.js |
Шаблоны HTML — templates/components.html (не публичный урок, заполнители не публиковать). Для нового типа задания сначала согласовать методику и добавить проверяемый общий компонент. Интерактивные прописи и специальные задания пока имеют собственную реализацию; не унифицировать их ценой потери функций.
