import React from "react";
import { useState, useEffect, useRef } from 'react';
import { Link } from "react-router-dom";
import Button from 'react-bootstrap/Button';
import Table from 'react-bootstrap/Table';
import '../../App.css';
import KarmienieFormularz from "../Formularze/KarmienieFormularz.js";
import UsunKarmienieFormularz from "../Formularze/UsunKarmienie.js";

/**
 * Tabela zawierająca harmonogram tygodnia karmień
 * @param {string} mode Tryb wyświetlania Harmonogramu
 */
const KarmienieHarmonogram = (mode) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const dzienTygodnia = ['Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota', 'Niedziela']
    const [godzinyOtwarcia, setGodziny] = useState([]);
    const [godziny, setTabelaGodziny] = useState(['09:00']);

    const [plan, setPlan] = useState([]);
    const [selectedCell, setSelected] = useState('09:00, Poniedziałek');
    const [selectedEntries, setSelectedEntries] = useState([]);
    const [editMode, setEditMode] = useState("");
    const prevModeRef = useRef();

    //modal
    const [showForm, setShowForm] = useState(false);
    const [showDeleteForm, setShowDeleteForm] = useState(false);

    // FUNCTIONS
    ///////////////////////////////////////////////////////

    /** Funkcja pobierająca dane z backendu */
    useEffect(() => {
        fetch('/karmienia')
            .then((res) => res.json())
            .then((val) => {
                setPlan(val.map(row => ({
                    zwierze: `${row['Nazwa zwierzęcia']}`,
                    pracownik: `${row.Imie} ${row.Nazwisko}`,
                    godzina: row.Godzina,
                    dzien: row.Dzien,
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
    }, []);

    useEffect(() => {
        if (prevModeRef.current !== mode.mode) {
            setEditMode(mode.mode);
        }
    }, [mode]);

    /**
     * Zaznaczenie komórki
     * @param {string} godzina Godzina reprezentowana komórke
     * @param {string} dzien Dzien reprezentowanay przez komórke
     */
    const handleCellClick = (godzina, dzien) => {
        const cellKey = `${godzina.padStart(5, '0')}, ${dzien}`;
        if(godzinyOtwarcia.find(entry => entry.godzina === godzina.padStart(5, '0') + ':00' && entry.dzien === dzien.toLowerCase())){
            handleShow(cellKey)
        }
    };

    /** Wciśnięcie usunięcia */
    const handleDelete = (entries) => {
        if(entries.length > 0){
            handleShowDelete(entries)
        }
    };

    //modal
    function handleClose () {
        setShowForm(false);
    } 

    function handleShow (cellKey) {
        setSelected(cellKey);
        setShowForm(true);
    };

    function handleCloseDelete () {
        setShowDeleteForm(false);
    } 

    function handleShowDelete (entries) {
        setSelectedEntries(entries);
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
            <KarmienieFormularz data={selectedCell} show={showForm} onHide={handleClose}/>
            <UsunKarmienieFormularz data={selectedEntries} show={showDeleteForm} onHide={handleCloseDelete}/>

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
            {godziny.map((godzina) => (
                <tr>
                    <th>{godzina}</th>
                    {dzienTygodnia.map((dzien, idx) => {
                        const entries = plan.filter(entry => entry.godzina === godzina + ':00' && entry.dzien === dzien.toLowerCase());
        
                        return (
                            <td key={idx}
                                className={
                                    (editMode === "Dodaj") ?
                                    ((godzinyOtwarcia.find(entry => entry.godzina === godzina.padStart(5, '0') + ':00' && entry.dzien === dzien.toLowerCase())) ? "td_green" : "")
                                    :
                                    ((editMode === "Usun") ? (entries.length > 0 ? "td_red" : "") : "")
                                }
                                onClick={() => editMode === "Dodaj" ? handleCellClick(godzina, dzien)
                                            : (editMode === "Usun" ? handleDelete(entries) : "")}>

                                {entries.length > 1 ? (
                                    <select className="table_select">
                                        {entries.map((entry, entryIdx) => (
                                            <option key={entryIdx}>
                                                {entry.zwierze} - {entry.pracownik}
                                            </option>
                                        ))}
                                    </select>
                                ) : (
                                    entries.length === 1 ? `${entries[0].zwierze} - ${entries[0].pracownik}` : ''
                                )}
                            </td>
                        );
                })}
                </tr>
            ))}
            </tbody>
    
            </Table>
            </div>

            <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
            
        </div>
    )
}

export default KarmienieHarmonogram;