import React from "react";
import { useState } from 'react';
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Formularz dodania danych do bazy - generowany dynamicznie
 * @param {string} title Tytuł formularza
 * @param {Object} fields Pola do wypełnienia
 * @param {string} dataTable Typ danych pobieranych z backendu
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 */
const Formularz = ({title, fields, dataTable, show, onHide}) => {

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
    /** Zmiana danych w polu */
    function handleChange(e){
        const { name, value } = e.target;
        setFormData((prevData) => ({
            ...prevData,
            [name]: value ? value : '',
        }));
    }

    /** Dodanie danych do bazy */
    function addData(){

        const dataToSend = Object.values(formData);

        fetch('/' + dataTable, {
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
                <Modal.Title>{title}</Modal.Title>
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
                                value={formData[field] ? formData[field] : ""}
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

export default Formularz