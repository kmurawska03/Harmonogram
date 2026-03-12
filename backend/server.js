require('dotenv').config();

// CONNECTION TO THE DATABASE
/*===================================================================================*/
const { Pool } = require('pg')
/** Utworzenie połaczenia z bazą danych - paremetry pobierane automatycznie z pliku .env */
const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_DATABASE,
    ssl: { rejectUnauthorized: false, },
})

/**
 * Połączenie z bazą w celu pobrania danych, bez dodatkowych zmiennych
 * @param {string} query_string Kwerend do wykonania
 */
async function connect_and_get(query_string){
    let res, client
    try {
        client = await pool.connect()
        res = await client.query(query_string)
    } catch (err) {
        console.error('Error during database operation:', err)
    } finally {
        if (client){ client.release() }
    }
    return res
}

/**
 * Połączenie z bazą w celu pobrania/modyfikacji/usunięcia danych, wymaga dodatkowych zmiennych
 * @param {string} query_string Kwerend do wykonania
 * @param {Array} values Tablica dodatkowych zmiennych
 */
async function connect_and_modify(query_string, values){
    let res, client
    try {
        client = await pool.connect()
        await client.query(query_string, values)
        res = 'ok'
    } catch (err) {
        res = err
    } finally {
        if (client){ client.release() }
    }
    return res
}

// CONNECTION TO THE FRONTEND
/*===================================================================================*/
const express = require('express')
const app = express()

const path = require('path');
const port = 5000;

app.use(express.json());

// Get data
/*===================================================================================*/
/** Pobierz dane pracowników */
app.get('/pracownicy', async (req, res) => {
    const results = await connect_and_get('SELECT id_pracownika AS "ID", imie AS "Imie", nazwisko AS "Nazwisko" FROM zoo.pracownik;')
    res.json(results.rows)
})

/** Pobierz dane pracowników dostępnych o konkretnej godzinie */
app.post('/wolni_pracownicy', async (req, res) => {
    const values = req.body;
    const results = await connect_and_get('SELECT id_pracownika AS "ID", imie AS "Imie", nazwisko AS "Nazwisko" FROM zoo.pracownik' +
                                          ' JOIN zoo.pracownikplan pp USING (id_pracownika)' +
                                          ' JOIN zoo.dzien_godzina USING (id_dzien_godzina)' +
                                          ' JOIN zoo.dzientygodnia USING (id_dnia)' +
                                          ' JOIN zoo.godzina USING (id_godziny)' +
                                          ' WHERE godzina = \'' + values.godzina + '\' AND dzien = \''+ values.dzien + '\'' +
                                          ' AND id_pracownik_plan NOT IN (SELECT kp.id_pracownik_plan FROM zoo.karmienieplan kp);')
    res.json(results.rows)
})

/** Pobierz dane zwierząt */
app.get('/zwierzeta', async (req, res) => {
    const results = await connect_and_get('SELECT id_zwierzecia AS "ID", nazwa AS "Nazwa", karmienia_na_tydzien AS "Ilość posiłków na tydzień" FROM zoo.zwierze;')
    res.json(results.rows)
})

/** Pobierz dane zwierząt dostępnych o konkretnej godzinie */
app.post('/zwierzeta_bez_przypisania', async (req, res) => {
    const values = req.body;
    const results = await connect_and_get('SELECT id_zwierzecia AS "ID", nazwa AS "Nazwa" FROM zoo.zwierze' +
                                          ' LEFT JOIN zoo.karmienieplan kp USING (id_zwierzecia)' +
                                                    ' WHERE id_zwierzecia NOT IN (SELECT id_zwierzecia FROM zoo.karmienieplan' +
                                                    ' JOIN zoo.dzien_godzina dg USING (id_dzien_godzina)' +
                                                    ' JOIN zoo.dzientygodnia USING (id_dnia)' +
                                                    ' JOIN zoo.godzina USING (id_godziny)' +
                                                    ' WHERE godzina = \'' + values.godzina + '\' AND dzien = \''+ values.dzien + '\')' +
                                          ' GROUP BY id_zwierzecia, nazwa, karmienia_na_tydzien' +
                                          ' HAVING COUNT(kp.id_zwierzecia) < karmienia_na_tydzien;')
    res.json(results.rows)
})

/** Pobierz godziny otwarcia obiektu */
app.get('/godziny', async (req, res) => {
    const results = await connect_and_get('SELECT dzien, godzina FROM zoo.dzien_godzina' +
                                          ' JOIN zoo.godzina USING (id_godziny)' +
                                          ' JOIN zoo.dzientygodnia USING (id_dnia)' +
                                          ' ORDER BY id_dnia, godzina;')
    res.json(results.rows)
})

/** Pobierz harmonogram karmienia (widok) */
app.get('/karmienia', async (req, res) => {
    const results = await connect_and_get('SELECT * FROM zoo.widok_karmienieplan;')
    res.json(results.rows)
})

/** Pobierz tygodniowy plan wybranego pracownika */
app.post('/plany', async (req, res) => {
    const values = req.body;
    const results = await connect_and_get('SELECT dzien, godzina, CASE' +
                                                                    ' WHEN id_pracownik_plan IN (SELECT id_pracownik_plan FROM zoo.karmienieplan)' +
                                                                    ' THEN TRUE ELSE FALSE' +
                                                                ' END' +
                                            ' AS czy_zajety FROM zoo.pracownikplan' +
                                            ' JOIN zoo.dzien_godzina USING (id_dzien_godzina)' +
                                            ' JOIN zoo.godzina USING (id_godziny)' +
                                            ' JOIN zoo.dzientygodnia USING (id_dnia)' +
                                            ' WHERE id_pracownika = ' + values.ID +
                                            ' ORDER BY id_dnia, godzina;')
    res.json(results.rows)
})

/** Pobierz zestawienie godzin pracy */
app.get('/zestawienie_godziny', async (req, res) => {
    const results = await connect_and_get('SELECT * FROM zoo.zoo_raport_pracownicy;')
    res.json(results.rows)
})

/** Pobierz zestawienie karmień zwierząt */
app.get('/zestawienie_karmienia', async (req, res) => {
    const results = await connect_and_get('SELECT * FROM zoo.zoo_raport_karmienia;')
    res.json(results.rows)
})

/** Pobierz zestawienie niedokarmianych zwierząt */
app.get('/zestawienie_karmienia_bez', async (req, res) => {
    const results = await connect_and_get('SELECT DISTINCT nazwa, wymagane, przypisane, status FROM zoo.zoo_raport_karmienia WHERE status = \'Poniżej wymagania\';')
    res.json(results.rows)
})

/** Pobierz godziny otwarcia obiektu - edytuj wynik */
app.get('/godziny_otwarcia', async (req, res) => {
    const results = await connect_and_get('SELECT dzien, godzina FROM zoo.dzien_godzina' +
                                        ' JOIN zoo.godzina USING (id_godziny)' +
                                        ' JOIN zoo.dzientygodnia USING (id_dnia)' +
                                        ' ORDER BY id_dnia, godzina;')

    const godziny = results.rows.reduce((acc, row) => {
            const { dzien, godzina } = row;
            if (!acc[dzien]) acc[dzien] = [];
            acc[dzien].push(godzina);
            return acc;
        }, {});
    res.json(godziny);
})


// Post data
/*===================================================================================*/
/** Dodaj pracownika - [imie, nazwisko] */
app.post('/pracownicy', async (req, res) => {
    const values = req.body;
    const query = 'INSERT INTO zoo.pracownik (id_pracownika, imie, nazwisko) SELECT COALESCE(MAX(id_pracownika), 0) + 1, $1, $2 FROM zoo.pracownik RETURNING *';

    const results = await connect_and_modify(query, values);

    if(results == 'ok'){
        res.status(201).json('Dodano pracownika.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Dodaj zwierze - [nazwa, ilość karmień na tydzień] */
app.post('/zwierzeta', async (req, res) => {
    const values = req.body;
    const query = 'INSERT INTO zoo.zwierze (id_zwierzecia, nazwa, karmienia_na_tydzien) SELECT COALESCE(MAX(id_zwierzecia), 0) + 1, $1, $2 FROM zoo.zwierze RETURNING *';

    const results = await connect_and_modify(query, values);
    if(results == 'ok'){
        res.status(201).json('Dodano zwierze.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Dodaj godziny pracy - [array] */
app.post('/godziny_pracownikow', async (req, res) => {
    const values = req.body;

    const query = 'CALL zoo.DodajDoPlanu($1);';
    const results = await connect_and_modify(query,[JSON.stringify(values)]);

    if(results == 'ok'){
        res.status(201).json('Dodano do planu.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Dodaj karmienie - [array] */
app.post('/karmienie_plan', async (req, res) => {
    const values = req.body;

    const query = 'CALL zoo.DodajDoHarmonogramu($1);';
    const results = await connect_and_modify(query,[JSON.stringify(values)]);

    if(results == 'ok'){
        res.status(201).json('Dodano do planu.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Zmień godziny otwarcia - [array] */
app.post('/godziny_otwarcia', async (req, res) => {
    const values = req.body;
    const query = 'CALL zoo.dodaj_godziny_w_zakresie($1)';

    const results = await connect_and_modify(query, [values]);

    if(results == 'ok'){
        res.status(201).json('Godziny otwarcia zmienione.');
    } else {
        res.status(500).json(results.message);
    }
});

// Edit data
/*===================================================================================*/
/** Zmień informacje pracownika - [id, imie, nazwisko] */
app.put('/pracownicy', async (req, res) => {
    const values = req.body;
    const query = 'UPDATE zoo.pracownik SET imie = $2, nazwisko = $3 WHERE id_pracownika = $1;';

    const results = await connect_and_modify(query, values);

    if(results == 'ok'){
        res.status(201).json('Wpis zmieniony.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Zmień informacje zwierzęcia - [id, nazwa, ilość karmień na tydzień] */
app.put('/zwierzeta', async (req, res) => {
    const values = req.body;
    const query = 'UPDATE zoo.pracownik nazwa = $2, karmienia_na_tydzien = $3 WHERE id_zwierzecia = $1';

    const results = await connect_and_modify(query, values);

    if(results == 'ok'){
        res.status(201).json('Wpis zmieniony.');
    } else {
        res.status(500).json(results.message);
    }
});

// Delete data
/*===================================================================================*/
/** Usuń pracownika - [id] */
app.delete('/pracownicy', async (req, res) => {
    const values = req.body;
    const query = 'CALL zoo.UsunPracownika($1)';

    const results = await connect_and_modify(query, values);

    if(results == 'ok'){
        res.status(201).json('Usunieto pracownika.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Usuń zwierzę - [id] */
app.delete('/zwierzeta', async (req, res) => {
    const values = req.body;
    const query = 'CALL zoo.UsunZwierze($1)';

    const results = await connect_and_modify(query, values);

    if(results == 'ok'){
        res.status(201).json('Usunieto zwierze.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Usuń godzinę pracy - [array] */
app.delete('/godziny_pracownikow', async (req, res) => {
    const values = req.body;

    const query = 'CALL zoo.UsunZPlanu($1);';
    const results = await connect_and_modify(query,[JSON.stringify(values)]);

    if(results == 'ok'){
        res.status(201).json('Usunięto z planu.');
    } else {
        res.status(500).json(results.message);
    }
});

/** Usuń karmienie - [array] */
app.delete('/karmienie_plan', async (req, res) => {
    const values = req.body;

    const query = 'CALL zoo.UsunZHarmonogramu($1);';
    const results = await connect_and_modify(query,[JSON.stringify(values)]);

    if(results == 'ok'){
        res.status(201).json('Usunięto z planu.');
    } else {
        res.status(500).json(results.message);
    }
});


app.use(express.static(path.join(__dirname, '../frontend/build')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/build', 'index.html'));
});

app.listen(port, () => {
  console.log(`Serwer działa na porcie ${port}\nW celu uruchomienia aplikacji przejdź w przeglądarce na strone http://localhost:${port}`);
});