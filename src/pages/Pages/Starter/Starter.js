import React from 'react';
import { Col, Container, Row } from 'reactstrap';
import Paginator from '../../../Components/Common/Paginator';
import TableContainer from '../../../Components/Common/TableContainer';


import menuList from "../../../common/data/menus.json"
import { Link } from 'react-router-dom';
import { useMemo } from 'react';
import { useState } from 'react';
import PageContainer from '../../../Components/Common/PageContainer';
import { ButtonCancel, ButtonGridEdit, ButtonGridSave, ButtonSave, ToolbarForm } from '../../../Components/Controls/Buttons';
import { StatusColBool, StatusColLinkBool, StatusColString } from '../../../Components/Controls/Badges';
import { CERRADO } from '../../../Components/constants/tipoEstado';


const Starter = () => {
  document.title ="Empty Page | " + process.env.REACT_APP_APPNAME;

  const [ dataSource, setDataSource ] =  useState(menuList)
  const columns = useMemo(()=> {
    var columnsTable = [];
    columnsTable = [...columnsTable, ...[
        {
            header: "Cód",
            accessorKey: "codigo",
            size: 16,
            cell : ({ row }) => (
                <Link  to="#"
                    className="link-primary  fw-bold">{row.original.codigo}</Link>
            )
        },
        {
            header: "Nombre",
            accessorKey: "nombre",
            cell : ({ row })=> {
                const { original : _item } =  row
                return(
                    <div className="d-flex flex-column">
                        <Link to="#" className="">{_item.nombre}</Link>
                    </div>

                )
            }
        },
    ]]
    return columnsTable;
  }, [])
  
  
  return (
    <React.Fragment>      
        <PageContainer title="Start" pageTitle = "Registro Academico" catchError ="Error TEst">
          <Row>
            <Col xs={12}>
              <TableContainer 
                columns={ columns }
                data = { dataSource }
                isGlobalFilter={true}
                
              />
            </Col>

            <Col xs={12}>
            <h6>Buttons</h6>
            <div className='d-flex  gap-3 mb-4'>
                <ButtonCancel />
                <ButtonSave />
              
                <ButtonCancel />
                <ButtonGridEdit />
                <ButtonGridSave />
              </div>
              <h6>Toolbar Form</h6>
              <ToolbarForm />
              <h6>Status</h6>
              <div className='d-flex  gap-3 mb-4'>
                 <StatusColBool status={true} />
                 <StatusColLinkBool status={true} />
                 <StatusColString status={CERRADO.init} />
              </div>
              <h6>Pagination Server</h6>
              <Paginator />
            </Col>
            
          </Row>
        </PageContainer>
    </React.Fragment>
  );
};

export default Starter;