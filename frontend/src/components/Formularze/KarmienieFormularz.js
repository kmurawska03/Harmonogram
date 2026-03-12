import React from "react";
import { useState, useEffect } from "react";
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Formularz dodania danych do Harmonogramu (tabela KarmieniePlan)
 * @param {Object} data Dane zapełniające pola formularza
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 */
const KarmienieFormularz = ({data, show, onHide}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    /** Dostępne na daną godzine zwierzęta */
    const [zwierzeta, setZwierzeta] = useState([]);
    /** Dostępni na daną godzine pracownicy */
    const [pracownicy, setPracownicy] = useState([]);

    const [zwierze, setZwierze] = useState('');
    const [pracownik, setPracownik] = useState('');
    const [dzien, setDzien] = useState('');
    const [godzina, setGodzina] = useState('');

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /** Ustawienie wybranej uwcześnie godziny */
    useEffect(() => {
        if (data) {
            const [g, d] = data.split(', ');
            setGodzina(g);
            setDzien(d);
            get_data(g, d);
        }
    }, [data]);

    /**
     * Pobranie danych z bazy o odpowiedniej godzinie i dniu
     * @param {string} g Wybrana godzina
     * @param {string} d Wybrany dzine
     */
    function get_data(g, d){

        fetch('/zwierzeta_bez_przypisania', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({godzina: g.padStart(5, '0') + ':00', dzien: d.toLowerCase()})
            })
            .then((res) => res.json())
            .then((val) => {
                setZwierzeta(val.map(row => ({
                    id: row.ID,
                    nazwa: `${row.Nazwa}`
                })));
                setZwierze(val[0].ID);
            })
            .catch((error) => {
                console.error('Error:', error);
            });

        fetch('/wolni_pracownicy', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({godzina: g.padStart(5, '0') + ':00', dzien: d.toLowerCase()})
            })
            .then((res) => res.json())
            .then((val) => {
                setPracownicy(val.map(row => ({
                    id: row.ID,
                    imie: `${row.Imie} ${row.Nazwisko}`
                })));
                setPracownik(val[0].ID);
            })
            .catch((error) => {
                console.error('Error:', error);
            });
    }

    const handleAnimalChange = (e) => {
        setZwierze(e.target.value);
    };

    const handleWorkerChange = (e) => {
        setPracownik(e.target.value);
    };

    /** Dodanie wpisu do bazy danych */
    function addData(){

        const dataToSend = {
            id_zwierzecia: zwierze,
            id_pracownik: pracownik,
            godzina: godzina.padStart(5, '0') + ':00',
            dzien: dzien.toLowerCase()
        };

        fetch('/karmienie_plan', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dataToSend)
        })
        .then(async res => {

            const results = await res.json();
            alert(JSON.stringify(results));

            if (res.ok) {
                window.location.reload();
                return true;
            }

            return false;
        })
    }
    
    /** Wciśnięcie zapisu */
    function onSave(){
        const res = addData();
        if(res) {
            onHide();
        }
    }
    
    // RETURN
    ///////////////////////////////////////////////////////
    return(
        <div className="modal_show">
            <Modal show={show} onHide={onHide}>

            <Modal.Header closeButton>
                <Modal.Title>Dodaj karmienie</Modal.Title>
            </Modal.Header>

            <Modal.Body>
            <form id="feedingForm">

            <p>
                <label>Zwierzę:<br/>
                <select value={zwierze} onChange={handleAnimalChange}>
                    {zwierzeta.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.nazwa}
                        </option>
                    ))}
                </select>
                </label>
            </p>

            <p>
                <label>Dostępni pracownicy:<br/>
                <select value={pracownik} onChange={handleWorkerChange}>
                    {pracownicy.map((d) => (
                        <option key={d.id} value={d.id}>
                            {d.imie}
                        </option>
                    ))}
                </select>
                </label>
            </p>

            <p>
                <label style={{marginRight: '40px'}}>Dzień tygodnia:<br/>
                    {dzien}
                </label>

                <label>Godzina:<br/>
                    {godzina}
                </label>
            </p>

            </form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>Anuluj</Button>
                <Button variant="secondary" onClick={onSave}>Zapisz</Button>
            </Modal.Footer>

            </Modal>
        </div>
    )
}

export default KarmienieFormularz