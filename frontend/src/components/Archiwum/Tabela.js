import React from "react";
import {useState, useEffect} from 'react';
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';

import Warning from "../Inne/Warning.js";
import EditFormularz from "../Formularze/EditFormularz.js";

/**
 * Automatycznie generowana tabela z możliwością edycji danych
 * @param {string} data_type Typ danych pobieranych z backendu
 * @param {function} passColumnsUp funkcja przesyłająca informacje o kolumnach do formularza
 */
const Tabela = ({data_type, passColumnsUp}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    /** Dane z bazy */
    const [db_data, setDbdata] = useState([]);
    /** Dynamicznie ustalane kolumny */
    const [columns, setColumns] = useState([]);
    /** Wybrany rząd */
    const [selectedRow, setRow] = useState([]);

    //modal
    const [showDeleteForm, setShowDeleteForm] = useState(false);
    const [showEditForm, setShowEditForm] = useState(false);

    // FUNCTIONS
    ///////////////////////////////////////////////////////
    /**
     * Funkcja pobierająca dane z backendu na podstawie podanego typu.
     * @param {string} type Typ danych pobieranych z backendu
     */
    function get_data(type){
        fetch('/' + type)
        .then(res => {
            return res.json()
        }).then(val => {
            setDbdata(val)
        })
    }

    /** Ustawienie danych w bazie */
    useEffect(() => {
        get_data(data_type);
    }, [data_type]);

    /** Ustawienie kolumn na podstawie danych z bazy */
    useEffect(() => {
        if (db_data.length > 0) {
          setColumns(Object.keys(db_data[0]));
          passColumnsUp(Object.keys(db_data[0]), data_type);
        }
    }, [db_data]);

    /**
     * Usunięcie wybranego wpisu z bazy danych
     * @param {int} row numer id z rzędu
     */
    function deleteEntry(row){
        fetch('/' + data_type, {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify([{id: row}])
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

    //delete
    /** Wciśnięcie przycisku usuń */
    function onDelete(){
        deleteEntry(selectedRow['ID']);
        handleCloseDelete();
    }

    function handleCloseDelete () {
        setShowDeleteForm(false);
    } 

    function handleShowDelete(newRow) {
        setRow(newRow);
        setShowDeleteForm(true);
    };


    //edit
    function handleCloseEdit() {
        setShowEditForm(false);
    } 

    function handleShowEdit(newRow) {
        setRow(newRow);
        setShowEditForm(true);
    };
    
    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div>

        <Warning show={showDeleteForm} onHide={handleCloseDelete} onDelete={onDelete}/>
        <EditFormularz fields={columns} dataTable={data_type} data={selectedRow} show={showEditForm} onHide={handleCloseEdit}/>

        <Table striped bordered hover class="table table-hover">
            
        <thead>
            <tr>
                {columns.map((column, index) => (
                    <th key={index}>{column}</th>
                ))}
                <th>Akcje</th>
            </tr>
        </thead>

        <tbody>
            {db_data.map((row, rowIndex) => (
                <tr key={rowIndex}>
                    {columns.map((column, colIndex) => (
                        <td key={colIndex} style={{
                            width: colIndex === 0 ? "50px" : "200px",
                            textAlign: "center"}}>
                            {row[column]}
                        </td>
                    ))}
                    <td>
                    <Button style={{ width: '50px', marginRight: '20px'}} onClick={() => handleShowEdit(row)}><img src="/icons/i_edit.png" width="20px"/></Button>
                    <Button style={{ width: '50px' }} onClick={() => handleShowDelete(row)}><img src="/icons/i_deleteCircle.png" width="20px"/></Button>
                    </td>
                </tr>
            ))}
        </tbody>

        </Table>
        </div>
    );
}

export default Tabela;