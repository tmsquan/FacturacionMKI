import React, { useCallback, useEffect, useRef, useState } from "react";
import { DxReportViewer, PreviewElements } from 'devexpress-reporting/dx-webdocumentviewer';
import 'devextreme/dist/css/dx.light.css';
import '@devexpress/analytics-core/dist/css/dx-analytics.common.css';
import '@devexpress/analytics-core/dist/css/dx-analytics.light.css';
import 'devexpress-reporting/dist/css/dx-webdocumentviewer.css';

import * as ko from 'knockout';

import { Modal, ModalBody, ModalFooter, UncontrolledAlert } from "reactstrap";
import { ButtonCancel } from "../../Components/Controls/Buttons";
import deCore from '../../common/core/dx-analytics-core.es.json'
import deRep from '../../common/core/dx-reporting.es.json'

import { REPORTING_URL } from "../../config";
import { useProfile } from "../../Components/Hooks/UserHooks";
import { useWindowDimensions } from "../../Components/Hooks/NativeHooks";


const getURL = REPORTING_URL;
/** Customize Panels */
const callbacks = {
    CustomizeLocalization: function (s, e) {
        e.LoadMessages(deCore);
        e.LoadMessages(deRep);
        s.UpdateLocalization({
            'Preview Parameters': 'Filtrar por '
        });
    },

    CustomizeElements: (s, e) => {
        var panelPart = e.GetById(PreviewElements.RightPanel);
        //console.log(PreviewElements);
        
        var index = e.Elements.indexOf(panelPart);//dxrd-image-padding dxrd-image-properties
        //e.Elements.splice(index, 1);
    },

    BeforeRender (s, e){
        /*const exportTabIndex = e.tabPanel.tabs.findIndex(tab => tab.name === "Export Options");
        if (exportTabIndex !== -1) {
            e.tabPanel.tabs.splice(exportTabIndex, 1);
        }*/
        e.tabPanel.width = 250
    },

}

/** Visualizador de Reporte
 * @param { boolean }  show "Mostrar/Ocultar Modal"
 * @param { boolean } canScape "Ocultar Con Scape"
 * @param { string }  modalTitle "Texto en Barra de Titulo"
 * @param { string }  urlReport "Texto en Barra de Titulo"
 * @param { Object }  params "Parametros { prm1: "", prm2: "" }"
 * @param { Object }  innerException "Excepción de Componente"
 * @param { function }  onHide "Ocultar Modal"
 */
const ReportViewerModal = ({
    show,
    canScape = true,
    modalTitle = "Custom Modal",
    urlReport = "",
    params = null,
    innerException = undefined,
    onHide = () => { },
}) => {

    const { userProfile } = useProfile()
    const [isFullScreenModal, setIsFullScreenModal] = useState(false)
    const { codigo } = userProfile;


    //Data params
    const [urlParams, setUrlParams] = useState({})
    const [showModal, setShowModal] = useState(false)

    const modalToggle_onClick = useCallback(() => {
        setShowModal(!showModal)
        onHide(!showModal)
    }, [showModal, onHide])


    useEffect(() => {
        setShowModal(show)
        if (show) {

            const localParameters = {
                userID: codigo
            }

            const inputParamters = params || {}
            const currentParams = {
                ...localParameters,
                ...inputParamters
            }

            const urls = Object.entries(currentParams || {})
                .map(e => e.join('=')).join('&');

            if (urls.trim()) {
                setUrlParams("?" + urls);
            } else
                setUrlParams("")
        }
    }, [show, params, codigo])


    return (
        <React.Fragment>
            <Modal backdrop={'static'}
                centered size={"xl"} scrollable
                keyboard={canScape}
                isOpen={showModal}
                toggle={modalToggle_onClick}
                className={isFullScreenModal ? "modal-fullscreen" : ""}
                modalClassName="modal fade flip " id="modalReport">
                <div className="p-3 bg-primary-subtle modal-header d-flex justify-content-between ">
                    <h5 className="modal-title">{modalTitle}</h5>
                    <div className="buttons">
                        <button type="button" className="btn btn-ghost-dark p-0 px-2"

                            onClick={(e) => setIsFullScreenModal(!isFullScreenModal)}>
                            <i className="ri-fullscreen-line fs-18" />
                        </button>
                        <button type="button" className="btn btn-ghost-dark py-2 btn-close" onClick={(e) => modalToggle_onClick(e)} aria-label="Close" />
                    </div>
                </div>

                <ModalBody className="p-0" >
                    <RViewer urlParams={urlParams} urlReport={urlReport} height={500} />

                </ModalBody>
                {innerException?.trim() && <ModalBody className="px-0">
                    <UncontrolledAlert color="danger" className="alert-label-icon label-arrow mb-xl-0">
                        <i className="ri-error-warning-line label-icon"></i><strong>Error: </strong>
                        {innerException}
                    </UncontrolledAlert>
                </ModalBody>}

                <ModalFooter className="py-0 bg-light report-modal-footer" >
                    <div className="d-flex  w-100 justify-content-between align-items-end">
                        <span className="text-muted fs-10">Ref. {urlReport} </span>
                        <div className="hstack gap-2">
                            <ButtonCancel title={"Cerrar"}
                                onClickEvent={() => modalToggle_onClick()} />
                        </div>
                    </div>

                </ModalFooter>
            </Modal>
        </React.Fragment>
    )
}
export default ReportViewerModal;

/** Viewer Component */
const RViewer = ({ urlParams, urlReport }) => {
    const viewerRef = useRef();
    const { breakpoint } = useWindowDimensions()
    const [reportHeight, setReportHeight] = useState(420)

    const reportUrl = ko.observable(`${urlReport}${urlParams}`);
    const requestOptions = {
        host: getURL,
        invokeAction: "DXXRDV",
        callbacks
    };

    useEffect(() => {
        const viewer = new DxReportViewer(viewerRef.current, {
            reportUrl,
            requestOptions,
            callbacks
        });
        viewer.render();
        return () => viewer.dispose();
    }, [])


    useEffect(() => {
        const handleResize = () => {
            var modalHeight = document.getElementById("modalReport")?.offsetHeight;
            if (!modalHeight) return;

            const dxReport = document.querySelector(".dx-designer")
            if (!dxReport) return;
            setReportHeight(modalHeight - 80)

        }
        handleResize();
        window.addEventListener('resize', handleResize);

        return () => window.removeEventListener('resize', handleResize);
        //eslint-disable-next-line 
    }, [])

    return (
        <div ref={viewerRef}
            style={{
                minHeight: "420px",
                height: reportHeight - (["xxl", "lg", "xl", "md"].includes(breakpoint) ? 0 : 200)
            }}></div>);
}