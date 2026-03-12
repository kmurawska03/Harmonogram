import React from "react";
import {useState, useEffect} from 'react';
import { Link } from "react-router-dom";
import Table from 'react-bootstrap/Table';
import Button from 'react-bootstrap/Button';

/**
 * Tabela zawierająca zestawienia (nieedytowalna)
 * @param {string} data_type Typ danych pobieranych z backendu
 */
const Zestawienie = ({data_type}) => {

    // VARIABLES
    ///////////////////////////////////////////////////////
    /** Dane z bazy */
    const [db_data, setDbdata] = useState([]);
    /** Dynamicznie ustalane kolumny */
    const [columns, setColumns] = useState([]);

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

    useEffect(() => {
        get_data(data_type);
    }, [data_type]);

    useEffect(() => {
        if (db_data.length > 0) {
          setColumns(Object.keys(db_data[0]));
        }
    }, [db_data]);
    
    // RETURN
    ///////////////////////////////////////////////////////
    return (
        <div>

        <Table striped bordered hover class="table table-hover">
            
        <thead>
            <tr>
                {columns.map((column, index) => (
                    <th key={index}>{column}</th>
                ))}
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
                </tr>
            ))}
        </tbody>

        </Table>

        <br/>
        <p><Button variant="primary" as={Link} to="/">Powrót</Button></p>
        
        </div>
    );
}

export default Zestawienie;