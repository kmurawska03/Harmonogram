import React from "react";
import { useState, useEffect } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Formularz edycji danych z tabeli
 * @param {Object} fields Pola do wypełnienia
 * @param {string} dataTable Typ danych pobieranych z backendu
 * @param {Object} data Dane do edycji zapełniające pola do wypełnienia
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 */
const EditFormularz = ({fields, dataTable, data, show, onHide}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    const [formData, setFormData] = useState(
        fields.slice(1).reduce((acc, field) => {
            acc[field] = '';
            return acc;
        }, {})
    );

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /** Ustawienie pól na podstawie danych z bazy */
    useEffect(() => {
        setFormData(
            fields.slice(1).reduce((acc, field) => {
                acc[field] = data[field];
                return acc;
            }, {})
        );
    }, [data]);

    /** Zmiana danych w polu */
    function handleChange(e){
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value ? value : '',
        }));
    }

    /** Zmiana danych w bazie */
    function editData(){
        const dataToSend = fields.map((field) => (data[field]));

        fetch('/' + dataTable, {
            method: 'PUT',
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
        const res = editData();
        if(res){
            onHide();
        }
    }

    // RETURN
    ///////////////////////////////////////////////////////
    return(
        <div className="modal_show">
            <Modal show={show} onHide={onHide}>

            <Modal.Header closeButton>
                <Modal.Title>Edytuj</Modal.Title>
            </Modal.Header>

            <Modal.Body>
            <form>
                {fields.slice(1).map((field, index) => (
                    <p key={index}>
                        <label style={{width: "200px", textAlign: "left"}}>
                        {field}:<br/>
                        { field === "Ilość posiłków na tydzień" ? (
                            <input
                                type="number"
                                name={field}
                                value={formData[field]}
                                onChange={handleChange}
                                min="1"
                                step="1"
                            />
                        ) : (
                            <input
                                type="text"
                                name={field}
                                value={formData[field]}
                                onChange={handleChange}
                            />
                        )}
                        </label>
                    </p>
                ))}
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

export default EditFormularz