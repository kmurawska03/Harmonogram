import React from "react";
import { useState, useEffect } from "react";
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Formularz usuwania danych a planu pracownika (tabela PracownikPlan)
 * @param {Object} data Dane zapełniające pola formularza
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 */
const UsunPlanFormularz = ({data, show, onHide}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const [entry, setEntry] = useState({});

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /** Ustawienie danych wybranego uwcześnie wpisu */
    useEffect(() => {
        if(data){
            setEntry(data)
        }
    }, [data]);

    /** Usuniecie wpisu z bazy danych */
    function deleteData(){
        fetch('/godziny_pracownikow', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(entry)
            })
            .then(async res => {

                const results = await res.json();
                alert(JSON.stringify(results));
    
                if (res.ok) {
                    localStorage.setItem("wybranyPracownik", data['id_pracownika']);
                    window.location.reload();
                    return true;
                }
    
                return false;
            })
    }
    
    /** Wciśnięcie usunięcia */
    function onDelete(){
        deleteData()
        onHide();
    }
    
    // RETURN
    ///////////////////////////////////////////////////////
    return(
        <div className="modal_show">
            <Modal show={show} onHide={onHide}>

            <Modal.Header closeButton>
                <Modal.Title>Usun wpis</Modal.Title>
            </Modal.Header>

            <Modal.Body>
            <form id="hourForm">
            <p>
                <label>Wpis do usunięcia:<br/>
                {data['imie']} - {data['godzina']}, {data['dzien']}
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

export default UsunPlanFormularz