

import React, { useEffect, useState } from 'react';
import { Container } from 'reactstrap';
import Breadcrumb from './BreadCrumb';
import CatchErrorAlert from './CatchErrorAlert';

/**
 * @param {*} props 
 * @returns 
 */
const PageContainer = (props) => {
    const [catchError, setCatchError] = useState("");

    useEffect(()=> {
        setCatchError(catchError)
    },[catchError])
    
    return (
        <React.Fragment>
            <div className="page-content" >
                <Container fluid>
                    <Breadcrumb title={ props.title } pageTitle={ props.pageTitle } />
                    <CatchErrorAlert  innerException ={ props.catchError } />
                    {props.children}
                </Container>
            </div>
        </React.Fragment>
    );
}

export default PageContainer