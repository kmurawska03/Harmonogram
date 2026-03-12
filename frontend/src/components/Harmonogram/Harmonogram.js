import React from "react";
import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import '../../App.css';
import UsunPlanFormularz from "../Formularze/UsunPlan.js";

/**
 * Tabela zawierająca harmonogram tygodnia pracownika
 * @param {string} mode Tryb wyświetlania Harmonogramu
 */
const Harmonogram = (mode) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const dzienTygodnia = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela']
    const [pracownicy, setPracownicy] = useState([{}]);
    const [godzinyOtwarcia, setGodziny] = useState([]);
    const [godziny, setTabelaGodziny] = useState(['09:00']);

    const [wybranyPracownik, setWybor] = useState(0);
    const [plan, setPlan] = useState([]);

    const [editMode, setEditMode] = useState("");
    const [selectedCells, setSelectedCells] = useState([]);
    const [selectedEntry, setSelectedEntry] = useState([]);
    const prevModeRef = useRef();

    const location = useLocation();

    //modal
    const [showDeleteForm, setShowDeleteForm] = useState(false);

    // FUNCTIONS
    ///////////////////////////////////////////////////////

    /** Funkcja pobierająca dane z backendu */
    useEffect(() => {
        fetch('/pracownicy')
            .then((res) => res.json())
            .then((val) => {
                setPracownicy(val.map(row => ({
                    id: row.ID,
                    imie: `${row.Imie} ${row.Nazwisko}`
                })));
            })
            .catch((error) => {
                console.error('Error:', error);
            });
        
        fetch('/godziny')
            .then(res => {
                return res.json()
            }).then(val => {
                setGodziny(val)
                const g = val.map(entry => entry.godzina);
                const minGodzina = Math.min(...g.map(godzina => parseInt(godzina.split(":")[0])));
                const maxGodzina = Math.max(...g.map(godzina => parseInt(godzina.split(":")[0])));

                const godzinyNew = [];
                for (let i = minGodzina; i <= maxGodzina; i++) {
                    godzinyNew.push(`${i}:00`);
                    godzinyNew.push(`${i}:30`);
                }
                godzinyNew.push(`${maxGodzina + 1}:00`);

                setTabelaGodziny(godzinyNew);
            });

        const savedPracownik = localStorage.getItem("wybranyPracownik");
        if (savedPracownik) {
            setWybor(parseInt(savedPracownik, 10));
            get_data(parseInt(savedPracownik, 10))
        }
    }, []);

    useEffect(() => {
        return () => {
            localStorage.removeItem("wybranyPracownik");
        };
    }, [location.pathname]);

    useEffect(() => {
        if (prevModeRef.current !== mode.mode) {
            setEditMode(mode.mode);
        }
    }, [mode]);

    /**
     * Pobierz plan z bazy dla odpowiedniego pracownika 
     * @param {int} id ID pracownika
     */
    function get_data(id){
        fetch('/plany', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ID: id})
        })
        .then(res => {
            return res.json()
        }).then(val => {
            setPlan(val)
        })
    }

    /** Zapis danych przy dodaniu */
    function save_data(){
        const formatted = selectedCells.map((cell) => {
            const [godzina, dzien] = cell.split(", ");
            return {
                id: wybranyPracownik,
                godzina: godzina.padStart(5, '0') + ':00',
                dzien: dzien.toLowerCase()
            };
        });

        fetch('/godziny_pracownikow', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formatted)
        })
        .then(async res => {

            const results = await res.json();
            alert(JSON.stringify(results));

            if (res.ok) {
                localStorage.setItem("wybranyPracownik", wybranyPracownik);
                window.location.reload();
                return true;
            }

            return false;
        })
    }

    const handleChange = async (event) => {
        await setWybor(event.target.value)
        get_data(event.target.value)
        setSelectedCells([]);
    };

    /**
     * Zaznaczenie/odznaczenie komórki
     * @param {string} godzina Godzina reprezentowana komórke
     * @param {string} dzien Dzien reprezentowanay przez komórke
     */
    const handleCellClick = (godzina, dzien) => {
        const cellKey = `${godzina}, ${dzien}`;
        setSelectedCells((prevSelectedCells) => {
            if (prevSelectedCells.includes(cellKey)) {
                return prevSelectedCells.filter((key) => key !== cellKey);
            } else {
                return [...prevSelectedCells, cellKey];
            }
        });
    };

    /** Wciśnięcie usunięcia */
    const handleDelete = (entry) => {
        if(entry){
            handleShowDelete(entry)
        }
    };

    function handleCloseDelete () {
        setShowDeleteForm(false);
    } 

    function handleShowDelete (entry) {
        const wybranyPracownikData = pracownicy.find(pracownik => pracownik.id == wybranyPracownik);
        const x = {
            id_pracownika: wybranyPracownik,
            imie: wybranyPracownikData ? wybranyPracownikData.imie : wybranyPracownik,
            dzien: entry.dzien,
            godzina: entry.godzina,
        };

        setSelectedEntry(x);
        setShowDeleteForm(true);
    };

    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div style={{
            width: "90%",
            margin: "0 auto",
            borderCollapse: "collapse",
        }}>

            <UsunPlanFormularz data={selectedEntry} show={showDeleteForm} onHide={handleCloseDelete}/>

            <select
                class="form-select"
                aria-label="Default select example"
                id="wybor-pracownika"
                value={wybranyPracownik}
                onChange={handleChange}
                >
                <option value="0">--wybierz pracownika--</option>
                {pracownicy.map((pracownik) => (
                    <option key={pracownik.id} value={pracownik.id}>
                        {pracownik.imie}
                    </option>
                ))}
            </select>

            <br/>

            <div>
            <Table striped bordered class="table">
            
            <thead>
                <tr>
                    <th>Godzina</th>
                    {dzienTygodnia.map((dzien, index) => (
                        <th>{dzien}</th>
                    ))}
                </tr>
            </thead>
    
            <tbody>
            {godziny.map((godzina, index) => (
                <tr>
                    <th>{godzina}</th>
                    {dzienTygodnia.map((dzien) => {
                        const x =  plan.find(entry => entry.godzina === godzina + ':00' && entry.dzien === dzien.toLowerCase())
                        return(
                        <td
                            className={
                                (editMode === "Dodaj") ?
                                ((godzinyOtwarcia.find(entry => entry.godzina === godzina.padStart(5, '0') + ':00' && entry.dzien === dzien.toLowerCase())) ?
                                    (selectedCells.find(entry => {
                                        const [selectedGodzina, selectedDzien] = entry.split(", ");
                                        return selectedGodzina === godzina && selectedDzien === dzien;
                                    }) ? "td_selected" : "td_green")
                                    :
                                    ""
                                )
                                :
                                ((editMode === "Usun") ? (x ? "td_red" : "") : "")
                            }
                            onClick={() => editMode === "Dodaj" ? handleCellClick(godzina, dzien)
                                        : (editMode === "Usun" ? handleDelete(x) : "")}>

                            {x ? (x.czy_zajety ? 'Pracuje (zajęty)' : 'Pracuje') : ''}
                        </td>
                        );
                    })}
                </tr>
            ))}
            </tbody>
    
            </Table>
            </div>

            {editMode === "Dodaj" ? (
            <p><Button variant="primary" onClick={save_data}>Zapisz</Button></p>
            ):(
                <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
            )}
            
        </div>
    )
}

export default Harmonogram;