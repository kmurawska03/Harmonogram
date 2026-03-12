import React from "react";
import Modal from 'react-bootstrap/Modal';
import Button from 'react-bootstrap/Button';

/**
 * Zatwierdzenie usunięcia wpisu
 * @param {boolean} show Warunek wyświetlenia
 * @param {function} onHide Funkcja ukrycia modal
 * @param {function} onDelete Funkcja usunięcia wykonywana przy zatwierdzeniu
 */
const Warning = ({show, onHide, onDelete}) => {

    // RETURN
    ///////////////////////////////////////////////////////
    return(
        <div className="modal_show">
            <Modal show={show} onHide={onHide}>

            <Modal.Header closeButton>
                <Modal.Title>Usun wpis</Modal.Title>
            </Modal.Header>

            <Modal.Body>
            <div style={{textAlign: 'center'}}>Czy na pewno chcesz usunąć ten wpis?</div>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={onHide}>Anuluj</Button>
                <Button variant="secondary" onClick={onDelete}>Tak, usuń ten wpis</Button>
            </Modal.Footer>

            </Modal>
        </div>
    )
}

export default Warning