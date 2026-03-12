/*
database.sql jest plikiem do wykonania w celu samodzielnego postawienia bazy danych PostgreSQL kompatybilnej z aplikacją projektu.
*/
--------------------------------------------------------------------
create schema zoo;

set SEARCH_PATH to zoo;

-- Utworzenie Tabel --
--------------------------------------------------------------------
create table pracownik
(
    id_pracownika integer     not null
        primary key,
    imie          varchar(50) not null,
    nazwisko      varchar(50) not null
);

create table zwierze
(
    id_zwierzecia        integer     not null
        primary key,
    nazwa                varchar(50) not null,
    opis                 text default 'brak opisu'::text,
    karmienia_na_tydzien integer     not null
);

create table godzina
(
    id_godziny integer not null
        primary key,
    godzina    time    not null
);

create table dzientygodnia
(
    id_dnia integer     not null
        primary key,
    dzien   varchar(20) not null
);

create table dzien_godzina
(
    id_dzien_godzina integer not null
        primary key,
    id_dnia          integer not null
        references dzientygodnia
            on delete cascade,
    id_godziny       integer not null
        references godzina
            on delete cascade,
    unique (id_dnia, id_godziny)
);

create table pracownikplan
(
    id_pracownik_plan integer not null
        primary key,
    id_pracownika     integer not null
        references pracownik
            on delete cascade,
    id_dzien_godzina  integer not null
        references dzien_godzina
            on delete cascade,
    unique (id_pracownika, id_dzien_godzina)
);

create table karmienieplan
(
    id_karmienie_plan integer not null
        primary key,
    id_zwierzecia     integer not null
        references zwierze
            on delete cascade,
    id_dzien_godzina  integer not null
        references dzien_godzina
            on delete cascade,
    id_pracownik_plan integer
        references pracownikplan
);

-- Utworzenie Widoków --
--------------------------------------------------------------------
create view widok_karmienieplan("Nazwa zwierzęcia", "Imie", "Nazwisko", "Godzina", "Dzien") as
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

create view zoo_raport_karmienia(nazwa, pracownik, data, wymagane, przypisane, status) as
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

create view zoo_raport_pracownicy(pracownik, przypisane, pracujace, procent_wykonania, dni_pracy) as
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

-- Utworzenie Triggerów --
--------------------------------------------------------------------
create function validate_pracownik() returns trigger
    language plpgsql
as
$$
BEGIN
    IF NEW.imie IS NULL OR NEW.imie = '' THEN
        RAISE EXCEPTION 'Imie nie może być puste.';
    END IF;

    IF NEW.nazwisko IS NULL OR NEW.nazwisko = '' THEN
        RAISE EXCEPTION 'Nazwisko nie może być puste.';
    END IF;

    IF NEW.imie ~ '[^a-zA-ZąćęłńóśżźĄĆĘŁŃÓŚŻŹ ]' THEN
        RAISE EXCEPTION 'Imie nie może zawierać znaków specjalnych (np. !, @, #).';
    END IF;

    IF NEW.nazwisko ~ '[^a-zA-ZąćęłńóśżźĄĆĘŁŃÓŚŻŹ ]' THEN
        RAISE EXCEPTION 'Nazwisko nie może zawierać znaków specjalnych (np. !, @, #).';
    END IF;

    IF length(NEW.imie) > 100 THEN
        RAISE EXCEPTION 'Imie nie może mieć więcej niż 100 znaków.';
    END IF;

    IF length(NEW.nazwisko) > 100 THEN
        RAISE EXCEPTION 'Nazwisko nie może mieć więcej niż 100 znaków.';
    END IF;

    RETURN NEW;
END;
$$;

create trigger validate_pracownik_before_insert
    before insert
    on pracownik
    for each row
execute procedure validate_pracownik();

create function validate_zwierze() returns trigger
    language plpgsql
as
$$
BEGIN
    IF NEW.nazwa IS NULL OR NEW.nazwa = '' THEN
        RAISE EXCEPTION 'Nazwa zwierzęcia nie może być pusta.';
    END IF;

    IF NEW.nazwa ~ '[^a-zA-ZąćęłńóśżźĄĆĘŁŃÓŚŻŹ ]' THEN
        RAISE EXCEPTION 'Nazwa zwierzęcia nie może zawierać znaków specjalnych (np. !, @, #).';
    END IF;

    IF length(NEW.nazwa) > 50 THEN
        RAISE EXCEPTION 'Nazwa zwierzęcia nie może mieć więcej niż 50 znaków.';
    END IF;

    RETURN NEW;
END;
$$;

create trigger validate_zwierze_before_insert
    before insert
    on zwierze
    for each row
execute procedure validate_zwierze();


-- Utworzenie Procedur --
--------------------------------------------------------------------
create procedure dodajdoplanu(IN dane json)
    language plpgsql
as
$$
DECLARE
    dzien_godzina JSON;
    _id_pracownika INT;
    _godzina TEXT;
    _dzien TEXT;
    _id_dg INT;
    _no INT;
BEGIN

    FOR dzien_godzina IN SELECT * FROM json_array_elements(dane) LOOP

        SELECT COALESCE(MAX(id_pracownik_plan), 0) + 1 INTO _no FROM zoo.pracownikplan;
        _id_pracownika := (dzien_godzina->>'id');
        _godzina := (dzien_godzina->>'godzina');
        _dzien := (dzien_godzina->>'dzien');

        SELECT id_dzien_godzina INTO _id_dg FROM zoo.dzien_godzina
            JOIN zoo.godzina USING (id_godziny)
            JOIN zoo.dzientygodnia USING (id_dnia)
        WHERE godzina = _godzina::time AND dzien = _dzien;

        INSERT INTO zoo.pracownikplan (id_pracownik_plan, id_pracownika, id_dzien_godzina)
        VALUES
        (_no, _id_pracownika, _id_dg)
        ON CONFLICT DO NOTHING;

    END LOOP;

END;
$$;

create procedure dodajdoharmonogramu(IN dane json)
    language plpgsql
as
$$
DECLARE
    _id_zwierze INT;
    _id_dg INT;
    _id_pp INT;
    _no INT;
BEGIN
        SELECT id_zwierzecia INTO _id_zwierze FROM zoo.zwierze
        WHERE id_zwierzecia = (dane->>'id_zwierzecia')::integer;

        SELECT id_dzien_godzina INTO _id_dg FROM zoo.dzien_godzina
            JOIN zoo.godzina USING (id_godziny)
            JOIN zoo.dzientygodnia USING (id_dnia)
        WHERE godzina = (dane->>'godzina')::time AND dzien = (dane->>'dzien');

        SELECT id_pracownik_plan INTO _id_pp FROM zoo.pracownikplan
        WHERE id_dzien_godzina = _id_dg AND id_pracownika = (dane->>'id_pracownik')::integer;

        SELECT COALESCE(MAX(id_karmienie_plan), 0) + 1 INTO _no FROM zoo.karmienieplan;

        INSERT INTO zoo.karmienieplan (id_karmienie_plan, id_zwierzecia, id_dzien_godzina, id_pracownik_plan)
        VALUES
        (_no, _id_zwierze, _id_dg, _id_pp)
        ON CONFLICT DO NOTHING;

END;
$$;

create procedure usunzharmonogramu(IN dane json)
    language plpgsql
as
$$
DECLARE
    _id_zwierze INT;
    _id_dg INT;
    _id_pracownik INT;
    _id_pp INT;
BEGIN
    SELECT id_zwierzecia INTO _id_zwierze FROM zoo.zwierze
    WHERE nazwa = (dane->>'zwierze');

    SELECT id_dzien_godzina INTO _id_dg FROM zoo.dzien_godzina
        JOIN zoo.godzina USING (id_godziny)
        JOIN zoo.dzientygodnia USING (id_dnia)
    WHERE godzina = (dane->>'godzina')::time AND dzien = (dane->>'dzien');

    SELECT id_pracownika INTO _id_pracownik FROM zoo.pracownik
    WHERE imie || ' ' || nazwisko = (dane->>'pracownik');

    SELECT id_pracownik_plan INTO _id_pp FROM zoo.pracownikplan
    WHERE id_dzien_godzina = _id_dg AND id_pracownika = _id_pracownik;

    DELETE FROM zoo.karmienieplan
    WHERE id_zwierzecia = _id_zwierze AND id_dzien_godzina = _id_dg AND id_pracownik_plan = _id_pp;

END;
$$;

create procedure usunzplanu(IN dane json)
    language plpgsql
as
$$
DECLARE
    _godzina TEXT;
    _dzien TEXT;
    _id_pracownik INT;
    _id_dg INT;
BEGIN
    _godzina := (dane->>'godzina');
    _dzien := (dane->>'dzien');

    SELECT id_pracownika INTO _id_pracownik FROM zoo.pracownik
    WHERE imie || ' ' || nazwisko = (dane->>'imie');

    SELECT id_dzien_godzina INTO _id_dg FROM zoo.dzien_godzina
        JOIN zoo.godzina USING (id_godziny)
        JOIN zoo.dzientygodnia USING (id_dnia)
    WHERE godzina = _godzina::time AND dzien = _dzien;

    DELETE FROM zoo.karmienieplan
    WHERE id_pracownik_plan IN (
        SELECT id_pracownik_plan
        FROM zoo.pracownikplan
        WHERE id_pracownika = _id_pracownik AND id_dzien_godzina = _id_dg
    );

    DELETE FROM zoo.pracownikplan
    WHERE id_pracownika = _id_pracownik AND id_dzien_godzina = _id_dg;

END;
$$;

create procedure usunpracownika(IN dane json)
    language plpgsql
as
$$
DECLARE
    _id_pracownik INT;
BEGIN
    _id_pracownik = (dane->>'id');

    DELETE FROM zoo.karmienieplan
    WHERE id_pracownik_plan IN (
        SELECT id_pracownik_plan
        FROM zoo.pracownikplan
        WHERE id_pracownika = _id_pracownik
    );

    DELETE FROM zoo.pracownikplan WHERE id_pracownika = _id_pracownik;

    DELETE FROM zoo.pracownik WHERE id_pracownika = _id_pracownik;

END;
$$;

create procedure usunzwierze(IN dane json)
    language plpgsql
as
$$
DECLARE
    _id_zwierze INT;
BEGIN
    _id_zwierze = (dane->>'id');

    DELETE FROM zoo.karmienieplan
    WHERE id_zwierzecia = _id_zwierze;

    DELETE FROM zoo.zwierze WHERE id_zwierzecia = _id_zwierze;
END;
$$;

create procedure dodaj_godziny_w_zakresie(IN zakresy json)
    language plpgsql
as
$$
DECLARE
    dzien_key TEXT;
    zakres_godzin JSONB;
    start_time TIME;
    end_time TIME;
    time_rn TIME;
    _id_dnia INT;
    _id_godziny INT;
    next_id INT;
BEGIN
    FOR dzien_key, zakres_godzin IN SELECT * FROM json_each(zakresy) LOOP
        SELECT id_dnia INTO _id_dnia FROM zoo.dzientygodnia WHERE dzien = dzien_key;

        start_time := (zakres_godzin->>0)::TIME;
        end_time := (zakres_godzin->>1)::TIME;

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

        time_rn := start_time;
        WHILE time_rn < end_time LOOP
            SELECT id_godziny INTO _id_godziny FROM zoo.godzina WHERE godzina = time_rn;
            IF NOT EXISTS (SELECT 1 FROM zoo.dzien_godzina WHERE id_dnia = _id_dnia AND id_godziny = _id_godziny) THEN
                SELECT COALESCE(MAX(id_dzien_godzina), 0) + 1 INTO next_id FROM zoo.dzien_godzina;
                INSERT INTO zoo.dzien_godzina (id_dzien_godzina, id_godziny, id_dnia) VALUES (next_id, _id_godziny, _id_dnia);
            END IF;
            time_rn := time_rn + INTERVAL '30 minutes';
        END LOOP;

    END LOOP;
END;
$$;


