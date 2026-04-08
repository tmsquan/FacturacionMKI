import React, { useEffect, useState } from 'react';
import {
  DropdownItem,
  DropdownMenu,
  DropdownToggle,
  Input,
  Modal,
  ModalBody,
  UncontrolledDropdown,
} from 'reactstrap';

import * as XLSX from 'xlsx/xlsx.mjs';
import { saveAs } from 'file-saver';
import CatchErrorAlert from './CatchErrorAlert';
//import { ModalLoading } from './ModalLoading';
import { toast } from 'react-toastify';

const ExportModal = ({
  name = '',
  options = {},
  bookName = '',
  headers = [],
  show = false,
  data = [],
  error = '',
  isloading = false,
  pages = 1,
  onHide = () => {},
}) => {
  const [catchError, setCatchError] = useState('');
  const [fileName, setFileName] = useState(name);

  const [showModal, setShowModal] = useState(show || false);
  const [selectedExtension, setSelectedExtension] = useState('xlsx');
  const [totalRecords, setTotalRecords] = useState(0);

  const [bookList, setBookList] = useState([]);

  function modal_toggle() {
    setShowModal(!showModal);
    onHide(!showModal);
  }

  const xls_downloadHandle = () => {
    if (totalRecords === 0) {
      toast.error('Sin Datos que exportar', {
        position: 'top-right',
        hideProgressBar: false,
        closeOnClick: false,
      });
      return;
    }

    const { columnsWidth, columnCurrency, columnDate, delimiterRemoveRow } = options;

    const extension = selectedExtension;
    var startCell = selectedExtension === 'csv' ? 'A1' : 'A2';

    var blob = undefined;
    const wBook = XLSX.utils.book_new();

    //Ading Sheets
    bookList.forEach((item, index) => {
      const currentData = item;
      const wSheet = XLSX.utils.json_to_sheet(currentData, { origin: startCell, skipHeader: true });
      if (columnsWidth) {
        wSheet['!cols'] = columnsWidth;
      }
      if (columnCurrency) {
        (columnCurrency || []).forEach((column) => {
          for (let i = 0; i <= currentData.length; i++) {
            var range = XLSX.utils.decode_cell(`${column}${i + 1}`);
            var cell_ref = XLSX.utils.encode_cell(range);
            if (!wSheet[cell_ref]) continue;

            wSheet[cell_ref].t = 'n';
            wSheet[cell_ref].z = '#0.00';
          }
        });
      }

      //Add Array Headers to A1
      if (selectedExtension === 'xlsx') {
        var customHeader = headers;
        if (pages > 1) customHeader = headers[index];

        XLSX.utils.sheet_add_aoa(wSheet, customHeader);
      }
      //add workSheet
      var customBookName = bookName;
      if (pages > 1) customBookName = bookName[index];
      XLSX.utils.book_append_sheet(wBook, wSheet, customBookName);

      blob = XLSX.write(wBook, {
        bookType: extension,
        type: 'array',
      });

      if (selectedExtension === 'csv') {
        blob = XLSX.utils.sheet_to_csv(wSheet, {
          FS: ';',
          strip: delimiterRemoveRow,
        });
      }
    });

    const bData = new Blob([blob], { type: extension });
    saveAs(bData, `${fileName}.${extension}`);
  };

  useEffect(() => {
    if (show) {
      setFileName(name);
      setShowModal(show);
    }
  }, [show, name]);

  useEffect(() => {
    if (!error) return;
    setCatchError(error);
  }, [error]);

  useEffect(() => {
    if (pages > 1) {
      let totales = 0;
      data.forEach((element) => {
        totales += element.length;
      });
      setTotalRecords(totales);
      setBookList(data);
      return;
    }

    setTotalRecords(data.length);
    setBookList([data]);
  }, [pages, data]);

  return (
    <React.Fragment>
      <Modal
        id="exportModal"
        tabIndex="-1"
        isOpen={showModal}
        toggle={() => {
          modal_toggle();
        }}
        centered
      >
        {/* <ModalLoading isLoading={isloading} /> */}
        <div className="modal-content border-0 overflow-hidden">
          <ModalBody className="login-modal p-3">
            <h5 className="text-white fs-20">Exportar a Excel</h5>
          </ModalBody>
          <CatchErrorAlert innerException={catchError} onClean={setCatchError} life={5000} />
          <ModalBody className="p-5 py-2">
            <h5 className="mb-3">
              Archivo generado por plantilla <small className="text-muted">{bookName}</small>
            </h5>
            {data.length > 0 ? (
              <form>
                <div className="mb-2">
                  <UncontrolledDropdown className="input-group">
                    <Input
                      type="text"
                      autoComplete="off"
                      className="form-control"
                      aria-label="Nombre de archivo"
                      id="field-fileName"
                      value={fileName}
                      onChange={({ target }) => setFileName(target.value)}
                      placeholder="Nombre de archivo"
                    />
                    <DropdownToggle tag="button" className="btn btn-secondary" type="button">
                      .{selectedExtension.toUpperCase()}
                    </DropdownToggle>
                    <DropdownMenu>
                      <li>
                        <DropdownItem onClick={(e) => setSelectedExtension('xlsx')}>
                          XLSX
                        </DropdownItem>
                      </li>
                      <li>
                        <DropdownItem onClick={(e) => setSelectedExtension('csv')}>
                          CSV
                        </DropdownItem>
                      </li>
                    </DropdownMenu>
                  </UncontrolledDropdown>
                </div>
                <div className="fs-11 text-end">
                  {pages} Página / {totalRecords} Registros{' '}
                </div>

                <button
                  type="button"
                  onClick={(e) => xls_downloadHandle()}
                  className="btn btn-primary w-100"
                >
                  Descargar
                </button>
              </form>
            ) : (
              <div
                className="alert alert-light py-2 px-3 mb-0 d-inline-flex align-items-center gap-2"
                role="status"
              >
                <span
                  class="spinner-border text-primary spinner-border-sm"
                  aria-hidden="true"
                ></span>
                <span className="mb-0 text-body">Cargando datos...</span>
              </div>
            )}
          </ModalBody>
        </div>
      </Modal>
    </React.Fragment>
  );
};

export default ExportModal;
