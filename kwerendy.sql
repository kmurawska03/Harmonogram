-- SELECT queries: TABLES --
--------------------------------------------------------------------
SELECT id_pracownika AS "ID", imie AS "Imie", nazwisko AS "Nazwisko" FROM zoo.pracownik;

SELECT id_pracownika AS "ID", imie AS "Imie", nazwisko AS "Nazwisko" FROM zoo.pracownik
JOIN zoo.pracownikplan pp USING (id_pracownika)
JOIN zoo.dzien_godzina USING (id_dzien_godzina)
JOIN zoo.dzientygodnia USING (id_dnia)
JOIN zoo.godzina USING (id_godziny)
WHERE godzina = '<godzina>' AND dzien = '<dzien>'
AND id_pracownik_plan NOT IN (SELECT kp.id_pracownik_plan FROM zoo.karmienieplan kp);

SELECT id_zwierzecia AS "ID", nazwa AS "Nazwa", karmienia_na_tydzien AS "Ilość posiłków na tydzień" FROM zoo.zwierze;

SELECT id_zwierzecia AS "ID", nazwa AS "Nazwa" FROM zoo.zwierze
LEFT JOIN zoo.karmienieplan kp USING (id_zwierzecia)
WHERE id_zwierzecia NOT IN (SELECT id_zwierzecia FROM zoo.karmienieplan
JOIN zoo.dzien_godzina dg USING (id_dzien_godzina)
JOIN zoo.dzientygodnia USING (id_dnia)
JOIN zoo.godzina USING (id_godziny)
WHERE godzina = '<godzina>' AND dzien = '<dzien>')
GROUP BY id_zwierzecia, nazwa, karmienia_na_tydzien
HAVING COUNT(kp.id_zwierzecia) < karmienia_na_tydzien;

SELECT dzien, godzina FROM zoo.dzien_godzina
JOIN zoo.godzina USING (id_godziny)
JOIN zoo.dzientygodnia USING (id_dnia)
ORDER BY id_dnia, godzina;

SELECT dzien, godzina, CASE
                        WHEN id_pracownik_plan IN (SELECT id_pracownik_plan FROM zoo.karmienieplan)
                        THEN TRUE ELSE FALSE
                      END AS czy_zajety FROM zoo.pracownikplan
JOIN zoo.dzien_godzina USING (id_dzien_godzina)
JOIN zoo.godzina USING (id_godziny)
JOIN zoo.dzientygodnia USING (id_dnia)
WHERE id_pracownika = <ID>
ORDER BY id_dnia, godzina;

SELECT dzien, godzina FROM zoo.dzien_godzina
JOIN zoo.godzina USING (id_godziny)
JOIN zoo.dzientygodnia USING (id_dnia)
ORDER BY id_dnia, id_godziny;


-- SELECT queries: VIEW --
--------------------------------------------------------------------
SELECT * FROM zoo.widok_karmienieplan;
-- Odpowiednik widok_karmienieplan:
SELECT z.nazwa    AS "Nazwa zwierzęcia",
       p.imie     AS "Imie",
       p.nazwisko AS "Nazwisko",
       g.godzina  AS "Godzina",
       d.dzien    AS "Dzien"
FROM zoo.karmienieplan
         JOIN zoo.zwierze z USING (id_zwierzecia)
         JOIN zoo.dzien_godzina USING (id_dzien_godzina)
         JOIN zoo.dzientygodnia d USING (id_dnia)
         JOIN zoo.godzina g USING (id_godziny)
         JOIN zoo.pracownikplan USING (id_pracownik_plan)
         JOIN zoo.pracownik p USING (id_pracownika);

SELECT * FROM zoo.zoo_raport_karmienia;
SELECT DISTINCT nazwa, wymagane, przypisane, status FROM zoo.zoo_raport_karmienia WHERE status = 'Poniżej wymagania';
-- Odpowiednik zoo_raport_karmienia:
WITH feedingdetails AS (SELECT zwierze.id_zwierzecia,
                               zwierze.nazwa,
                               concat(pracownik.imie, ' ', pracownik.nazwisko)     AS pracownik,
                               concat(dzientygodnia.dzien, ' - ', godzina.godzina) AS data
                        FROM zoo.karmienieplan
                                 JOIN zoo.dzien_godzina USING (id_dzien_godzina)
                                 JOIN zoo.pracownikplan USING (id_pracownik_plan)
                                 JOIN zoo.pracownik USING (id_pracownika)
                                 RIGHT JOIN zoo.zwierze USING (id_zwierzecia)
                                 JOIN zoo.godzina USING (id_godziny)
                                 JOIN zoo.dzientygodnia USING (id_dnia)
                        GROUP BY zwierze.id_zwierzecia, zwierze.nazwa, pracownik.imie, pracownik.nazwisko,
                                 dzien_godzina.id_dnia, dzientygodnia.dzien, godzina.godzina
                        ORDER BY zwierze.nazwa, dzien_godzina.id_dnia, godzina.godzina),
     feedingsummary AS (SELECT zwierze.id_zwierzecia,
                               zwierze.nazwa,
                               zwierze.karmienia_na_tydzien AS wymagane,
                               count(kp.id_zwierzecia)      AS przypisane
                        FROM zoo.karmienieplan kp
                                 RIGHT JOIN zoo.zwierze USING (id_zwierzecia)
                        GROUP BY zwierze.id_zwierzecia, zwierze.karmienia_na_tydzien
                        ORDER BY zwierze.id_zwierzecia)
SELECT fs.nazwa,
       fd.pracownik,
       fd.data,
       fs.wymagane,
       fs.przypisane,
       CASE
           WHEN fs.przypisane >= fs.wymagane THEN 'OK'::text
           ELSE 'Poniżej wymagania'::text
           END AS status
FROM feedingsummary fs
         LEFT JOIN feedingdetails fd USING (id_zwierzecia)
ORDER BY fs.nazwa;

SELECT * FROM zoo.zoo_raport_pracownicy;
-- Odpowiednik zoo_raport_pracownicy:
WITH pracownicy AS (SELECT concat(p.imie, ' ', p.nazwisko) AS pracownik,
                           count(pp.id_pracownika)         AS przypisane,
                           count(kp.id_pracownik_plan)     AS pracujace,
                           CASE
                               WHEN count(pp.id_pracownika) = 0 THEN 'Brak godzin'::text
                               ELSE concat(round(count(kp.id_pracownik_plan)::numeric * 1.0 /
                                                 count(pp.id_pracownika)::numeric * 100::numeric, 2), '%')
                               END                         AS procent_wykonania,
                           count(DISTINCT dg.id_dnia)      AS dni_pracy,
                           0                               AS isaverage
                    FROM zoo.karmienieplan kp
                             RIGHT JOIN zoo.pracownikplan pp USING (id_pracownik_plan)
                             RIGHT JOIN zoo.pracownik p USING (id_pracownika)
                             JOIN zoo.dzien_godzina dg ON pp.id_dzien_godzina = dg.id_dzien_godzina
                    GROUP BY p.id_pracownika, p.imie, p.nazwisko),
     podsumowanie AS (SELECT 'Średnia'::text                      AS pracownik,
                             round(avg(pracownicy.przypisane), 2) AS przypisane,
                             round(avg(pracownicy.pracujace), 2)  AS pracujace,
                             concat(round(avg(pracownicy.pracujace) * 1.0 / avg(pracownicy.przypisane) * 100::numeric,
                                          2), '%')                AS procent_wykonania,
                             round(avg(pracownicy.dni_pracy), 0)  AS dni_pracy,
                             1                                    AS isaverage
                      FROM pracownicy)
SELECT raport.pracownik,
       raport.przypisane,
       raport.pracujace,
       raport.procent_wykonania,
       raport.dni_pracy
FROM (SELECT pracownicy.pracownik,
             pracownicy.przypisane,
             pracownicy.pracujace,
             pracownicy.procent_wykonania,
             pracownicy.dni_pracy,
             pracownicy.isaverage
      FROM pracownicy
      UNION ALL
      SELECT podsumowanie.pracownik,
             podsumowanie.przypisane,
             podsumowanie.pracujace,
             podsumowanie.procent_wykonania,
             podsumowanie.dni_pracy,
             podsumowanie.isaverage
      FROM podsumowanie) raport
ORDER BY raport.isaverage, raport.pracujace DESC, raport.przypisane DESC, raport.pracownik;


-- INSERT queries --
--------------------------------------------------------------------
INSERT INTO zoo.pracownik (id_pracownika, imie, nazwisko)
SELECT COALESCE(MAX(id_pracownika), 0) + 1, $1, $2 FROM zoo.pracownik
RETURNING *;

INSERT INTO zoo.zwierze (id_zwierzecia, nazwa, karmienia_na_tydzien)
SELECT COALESCE(MAX(id_zwierzecia), 0) + 1, $1, $2 FROM zoo.zwierze
RETURNING *;

/*
Dodanie wpisów do bardziej złożonych tabel odbywa się za pomocą procedur.
W celu znalezienia dokładnego użycia kwerendu INSERT należy odwołać się do sekcji 'Utworzenie Procedur' w pliku database.sql
*/

CALL zoo.DodajDoPlanu($1);
/*
Odpowiednik:
INSERT INTO zoo.pracownikplan (id_pracownik_plan, id_pracownika, id_dzien_godzina)
        VALUES
        (_no, _id_pracownika, _id_dg)
        ON CONFLICT DO NOTHING;
*/

CALL zoo.DodajDoHarmonogramu($1);
/*
Odpowiednik:
INSERT INTO zoo.karmienieplan (id_karmienie_plan, id_zwierzecia, id_dzien_godzina, id_pracownik_plan)
        VALUES
        (_no, _id_zwierze, _id_dg, _id_pp)
        ON CONFLICT DO NOTHING;
*/

CALL zoo.dodaj_godziny_w_zakresie($1);
/*
Odpowiednik:
INSERT INTO zoo.dzien_godzina (id_dzien_godzina, id_godziny, id_dnia) VALUES (next_id, _id_godziny, _id_dnia);
*/

-- UPDATE queries --
--------------------------------------------------------------------
UPDATE zoo.pracownik
SET imie = $2, nazwisko = $3
WHERE id_pracownika = $1;

UPDATE zoo.pracownik
SET nazwa = $2, karmienia_na_tydzień = $3
WHERE id_zwierzecia = $1;

-- DELETE queries --
--------------------------------------------------------------------
/*
Usuwanie wpisów z tabel odbywa się za pomocą procedur z powodu możliwego zminimalizowanie otwarcia połączeń z bazą danych.
W celu znalezienia dokładnego użycia kwerendu DELETE należy odwołać się do sekcji 'Utworzenie Procedur' w pliku database.sql
*/

CALL zoo.UsunPracownika($1);
/*
Odpowiednik:
DELETE FROM zoo.karmienieplan
WHERE id_pracownik_plan IN (
    SELECT id_pracownik_plan
    FROM zoo.pracownikplan
    WHERE id_pracownika = _id_pracownik
);

DELETE FROM zoo.pracownikplan WHERE id_pracownika = _id_pracownik;

DELETE FROM zoo.pracownik WHERE id_pracownika = _id_pracownik;
*/

CALL zoo.UsunZwierze($1);
/*
Odpowiednik:
DELETE FROM zoo.karmienieplan
WHERE id_zwierzecia = _id_zwierze;

DELETE FROM zoo.zwierze WHERE id_zwierzecia = _id_zwierze;
*/

CALL zoo.UsunZPlanu($1);
/*
Odpowiednik:
DELETE FROM zoo.karmienieplan
WHERE id_pracownik_plan IN (
    SELECT id_pracownik_plan
    FROM zoo.pracownikplan
    WHERE id_pracownika = _id_pracownik AND id_dzien_godzina = _id_dg
);

DELETE FROM zoo.pracownikplan
WHERE id_pracownika = _id_pracownik AND id_dzien_godzina = _id_dg;
*/

CALL zoo.UsunZHarmonogramu($1);
/*
Odpowiednik:
DELETE FROM zoo.karmienieplan
WHERE id_zwierzecia = _id_zwierze AND id_dzien_godzina = _id_dg AND id_pracownik_plan = _id_pp;
*/

/*
Dodatkowo kwerend DELETE jest używany przy modyfikacji godzin w funkcji 'dodaj_godziny_w_zakresie':
DELETE FROM zoo.karmienieplan WHERE id_dzien_godzina IN (
    SELECT id_dzien_godzina FROM zoo.dzien_godzina
    WHERE id_dnia = _id_dnia AND id_godziny IN (SELECT id_godziny FROM zoo.godzina WHERE godzina < start_time OR godzina >= end_time)
);

DELETE FROM zoo.pracownikplan WHERE id_dzien_godzina IN (
    SELECT id_dzien_godzina FROM zoo.dzien_godzina
    WHERE id_dnia = _id_dnia AND id_godziny IN (SELECT id_godziny FROM zoo.godzina WHERE godzina < start_time OR godzina >= end_time)
);

DELETE FROM zoo.dzien_godzina
WHERE id_dnia = _id_dnia AND id_godziny IN (SELECT id_godziny FROM zoo.godzina WHERE godzina < start_time OR godzina >= end_time);
*/
