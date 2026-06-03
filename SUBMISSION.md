## Krok 3 — co zrobiłem i dlaczego

Dodałem formularz umożliwiający ręczne dodawanie nowych wiadomości do kolejki. Po wysłaniu formularza aplikacja wywołuje endpoint klasyfikacji i automatycznie dodaje wynik do panelu weryfikacji. Wybrałem tę funkcję, ponieważ najlepiej odzwierciedla rzeczywisty przepływ pracy operatora.

## AI — jak używałem narzędzi

- Narzędzia: ChatGPT
- Prompt który zadziałał najlepiej: "Create a TypeScript-safe React state update function for approving, rejecting and editing queue items without mutating state."
- Gdzie AI się pomylił i co poprawiłem ręcznie: Początkowa implementacja pozwalała zatwierdzić lub odrzucić element w trakcie edycji draftu. Poprawiłem logikę zarządzania stanem, aby zakończyć edycję po zmianie statusu i zablokować niepożądane akcje.
- Szacowany udział AI w kodzie: 60% wygenerowane, 40% dostosowane i poprawione ręcznie.
