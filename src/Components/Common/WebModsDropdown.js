import React, { useState } from 'react';
import { Col, Dropdown, DropdownMenu, DropdownToggle, Row, Table } from 'reactstrap';
import SimpleBar from "simplebar-react";
//import images

import classnames from "classnames"
import { Link, useNavigate } from 'react-router-dom';
import FeatherIcon from 'feather-icons-react';
import { useDispatch } from 'react-redux';
import { createSelector } from 'reselect';

import { onUpdateCurrentModulo } from '../../slices/auth/system/thunk';
import { useSelector } from 'react-redux';

const WebModsDropdown = () => {
    const history =  useNavigate()
    const dispatch = useDispatch();


    //Control State
    const [isApplicationPanel, setIsApplicationPanel ] =  useState(true)

    const selectSysState = (state) => state.System;
    const selectSystemProperty =  createSelector(
        selectSysState,
        (sys) => ({
            moduloList: sys.moduloList,
            currentModulo : sys.currentModulo,
        }
    ));

    const { 
        moduloList,
        currentModulo, 
    } = useSelector(selectSystemProperty);



    const [isWebAppDropdown, setIsWebAppDropdown] = useState(false);
    const toggleWebAppDropdown = () => {
        setIsWebAppDropdown(!isWebAppDropdown);
    };

    const  webAppDropdown_onClick = (e) => {
        const { data } =  e
        dispatch(onUpdateCurrentModulo(data))
        setIsWebAppDropdown(false)
    }

    return (
        <React.Fragment>
            <Dropdown isOpen={isWebAppDropdown} toggle={toggleWebAppDropdown} className="topbar-head-dropdown ms-1 header-item">
                <DropdownToggle tag="button" type="button" className="btn btn-icon btn-topbar btn-ghost-secondary rounded-circle">
                    <i className='bx bx-category-alt fs-22'></i>
                </DropdownToggle>
                <DropdownMenu className="dropdown-menu-lg p-0 dropdown-menu-end">
                    <div className="p-3 border-top-0 border-start-0 border-end-0 border-dashed border">
                        <Row className="align-items-center">
                            <Col>
                                <h6 className="m-0 fw-semibold fs-15"> Aplicaciones </h6>
                            </Col>
                            <div className="col-auto">
                                <Link to="#" className="btn btn-sm btn-soft-info"
                                    onClick={(e) => setIsApplicationPanel(!isApplicationPanel)}> 
                                    { isApplicationPanel ? (`Ver Todo (${moduloList.length})`) : "Atrás"  }  <i className="ri-arrow-right-s-line align-middle"></i></Link>
                            </div>
                        </Row>
                    </div>

                    <div className="p-2">
                        {isApplicationPanel && <div className="row g-0 row-cols-3">
                            { moduloList.slice(0,6).map((_item, index)=>(
                            <Col key={index}>
                                <Link to="#" className={ classnames({
                                    "bg-light" : currentModulo.opm_codigo === _item.opm_codigo
                                    },"dropdown-icon-item")} 
                                    onClick={(e) => webAppDropdown_onClick({
                                        originalEvent :  e,
                                        data: _item
                                    })}>
                                    {/* <FeatherIcon icon="box"/>  */}
                                    <i className={`${_item.mod_icono}`} style={{fontSize:"2rem"}}></i>
                                    <span>{_item.mod_nombre}</span>
                                </Link>
                            </Col>
                            ))} 
                            
                        </div>
                        }

                        {!isApplicationPanel && <SimpleBar style={{ maxHeight: "300px" }}>
                            <Table size='sm' hover striped>
                                <tbody className="align-middle">
                                {moduloList.map((_item,index) => 
                                    <React.Fragment key={index}>
                                        <tr 
                                            onClick={(e) =>webAppDropdown_onClick({
                                                    originalEvent :  e,
                                                    data: _item
                                                }) }>
                                            <td>
                                                { currentModulo.opm_codigo === _item.opm_padre &&  
                                                    <div className='avatar-xs icon-effect'>
                                                
                                                    <div className='avatar-title bg-transparent text-primary rounded-circle h2'>
                                                        <i className='ri-check-fill'/>
                                                    </div>
                                                </div>}
                                            </td>
                                            <td> 
                                                <Link to="#" className=" fs-6 lh-base text-reset">{_item.mod_nombre}</Link>
                                            </td>
                                            <td>
                                                <button type="button" 
                                                    className="btn btn-icon btn-sm btn-ghost-secondary remove-item-btn" 
                                                    onClick={(e) => {}}><i className="ri-arrow-go-forward-fill fs-16"></i>
                                                </button>
                                            </td>
                                        </tr>
                                    </React.Fragment>
                                
                                )}
                                </tbody>
                            </Table>
                        </SimpleBar>}
                    </div>
                </DropdownMenu>
            </Dropdown>
        </React.Fragment>
    );
};

export default WebModsDropdown;