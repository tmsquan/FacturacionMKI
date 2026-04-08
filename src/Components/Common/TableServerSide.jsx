import React, { useEffect, useState } from 'react';
import { Table, Pagination, PaginationItem, PaginationLink, Spinner } from 'reactstrap';
import axios from 'axios';

const TableServerSite = ({ columns, fetchUrl, title }) => {
    const [data, setData] = useState([]);
    const [totalRows, setTotalRows] = useState(0);
    const [perPage] = useState(10);
    const [currentPage, setCurrentPage] = useState(1);
    const [loading, setLoading] = useState(false);

    const fetchData = async (page) => {
        setLoading(true);
        try {
            const res = await axios.get(`${fetchUrl}?page=${page}&limit=${perPage}`);
            setData(res.data.data);
            setTotalRows(res.data.total);
        } catch (err) {
            console.error("Error al cargar datos", err);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchData(currentPage);
    }, [currentPage]);

    const totalPages = Math.ceil(totalRows / perPage);

    return (
        <div className="mb-5">
            <h5>{title}</h5>
            {loading && <Spinner size="sm" />}
            <Table borderless striped hover size='sm' className=" align-middle table-nowrap mb-0">
                <thead>
                    <tr>
                        {columns.map((col, i) => <th key={i}>{col.label}</th>)}
                    </tr>
                </thead>
                <tbody>
                    {!loading && data.map((row, i) => (
                        <tr key={i}>
                            {columns.map((col, j) => <td key={j}>{row[col.key]}</td>)}
                        </tr>
                    ))}
                </tbody>
            </Table>

            <Pagination>
                <PaginationItem disabled={currentPage === 1}>
                    <PaginationLink previous onClick={() => setCurrentPage(currentPage - 1)} />
                </PaginationItem>

                {[...Array(totalPages)].map((_, i) => (
                    <PaginationItem key={i} active={currentPage === i + 1}>
                        <PaginationLink onClick={() => setCurrentPage(i + 1)}>
                            {i + 1}
                        </PaginationLink>
                    </PaginationItem>
                ))}

                <PaginationItem disabled={currentPage === totalPages}>
                    <PaginationLink next onClick={() => setCurrentPage(currentPage + 1)} />
                </PaginationItem>
            </Pagination>
        </div>
    );
};

export default TableServerSite;
