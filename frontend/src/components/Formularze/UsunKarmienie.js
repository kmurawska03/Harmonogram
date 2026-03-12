import React from "react";
import { useState, useEffect } from "react";
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Formularz usuwania danych do Harmonogramu (tabela KarmieniePlan)
 * @param {Object} data Dane zapełniające pola formularza
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 */
const UsunKarmienieFormularz = ({data, show, onHide}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const [selectedEntry, setSelectedEntry] = useState(0);
    const [entries, setEntries] = useState([{zwierze: '1', pracownik:'1', dzien: '1', godzina: '1'}]);

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /** Ustawienie wybranego uwcześnie wpisu */
    useEffect(() => {
        setSelectedEntry(0);
        if(data.length > 0){
            setEntries(data)
        }
    }, [data]);

    const handleEntryChange = (e) => {
        setSelectedEntry(e.target.value);
    };

    /** Usunięcie danych z bazy */
    function deleteData(){
        fetch('/karmienie_plan', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(entries[selectedEntry])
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
    
    /** Wciśnięcie usunięcia */
    function onDelete(){
        deleteData();
        onHide();
    }
    
    // RETURN
    ///////////////////////////////////////////////////////
    return(
        <div className="modal_show">
            <Modal show={show} onHide={onHide}>

            <Modal.Header closeButton>
                <Modal.Title>Usun karmienie</Modal.Title>
            </Modal.Header>

            <Modal.Body>
            <form id="feedingForm">

            <p>
                <select value={selectedEntry} onChange={handleEntryChange}>
                    {data.map((d, id) => (
                        <option key={id} value={id}>
                            {d.zwierze} - {d.pracownik}
                        </option>
                    ))}
                </select>
            </p>

            <p>
                <label>Wpis do usunięcia:<br/>
                {entries[selectedEntry].zwierze} - {entries[selectedEntry].pracownik}<br/>
                {entries[selectedEntry].dzien}, {entries[selectedEntry].godzina}
                </label>
            </p>

            <div style={{textAlign: 'right'}}>Czy na pewno chcesz usunąć ten wpis?</div>
                
            </form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>Anuluj</Button>
                <Button variant="secondary" onClick={onDelete}>Tak, usuń ten wpis</Button>
            </Modal.Footer>

            </Modal>
        </div>
    )
}

export default UsunKarmienieFormularz