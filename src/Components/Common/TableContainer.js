
import React, { Fragment, useEffect, useState } from "react";
import {
        useReactTable,
        getCoreRowModel,
        getFilteredRowModel,
        getPaginationRowModel,
        getSortedRowModel,
        flexRender,
    }  from  "@tanstack/react-table"
import { rankItem } from '@tanstack/match-sorter-utils';

import { Col, Input, Pagination, PaginationItem, PaginationLink, Row, Table } from "reactstrap"
import { CheckBoxFilter, GlobalFilter } from "./filters";

import classnames from "classnames"
import TableSearchNoResult  from "./TableSearchNoResult";
import SearchNoResult from "./SearchNoResult";

const TableContainer = ({
    isMultipleSelection,
    isGlobalFilter,
    columns,
    customPageSize = 10,
    rowsPerPageOptions,
    data,
    startPage = undefined,
    tableClass = "table-hover align-middle mb-0 table-striped table-sm",
    theadClass = "table-light",
    thClass = "",
    trClass = "",
    divClass = "table-responsive",
    loading,
    children,
    filtered :  defaultFilter,
    hiddenColumns = [],
    onSetRowSelected,
    showLengend = true,
}) => {
    //Control State
    const [rowSelection, setRowSelection] = React.useState({})

    const [columnFilters, setColumnFilters] = useState ([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const fuzzyFilter = (row, columnId, value, addMeta) => {
        const itemRank = rankItem(row.getValue(columnId), value);
        addMeta({
            itemRank
        });
    return itemRank.passed;
    };

    const [firstRowOnPage, setFirstRowOnPage] = useState(0)
    const [lastRowOnPage, setLastRowOnPage] =  useState(0)

    /* ********* INIT Component *********** */
    const [ pagination, setPagination ] = useState({
        pageIndex: startPage || 0, //initial page index
        pageSize: customPageSize, //default page size
    });

    const table = useReactTable({
        autoResetPageIndex: false,
        enableRowSelection :  isMultipleSelection,
        columns,
        data,
        filterFns: {
            fuzzy: fuzzyFilter,
        },
        state: {
            columnFilters,
            globalFilter,
            pagination,
            rowSelection,
            columnVisibility: hiddenColumns.reduce((a, v) => ({ ...a, [v]: false}), {}) 
        },
        initialState:{
            //rowSelection: true,
            globalFilter,
            pagination
            // sortBy:[],
            // hiddenColumns: hiddenColumns
        },
        onRowSelectionChange: setRowSelection,
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        globalFilterFn: fuzzyFilter,
        getCoreRowModel: getCoreRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        getSortedRowModel: getSortedRowModel(),

        onPaginationChange: setPagination,
    })

    const {
        getHeaderGroups,
        getCanPreviousPage,
        getCanNextPage,
        getPageOptions,
        setPageIndex,
        nextPage,
        previousPage,

        setPageSize,
        resetPageIndex,
        getPreFilteredRowModel,

        //RowsOperaction
        getSelectedRowModel,
        getRowModel,
      } = table;


    useEffect(()=>  {
        const { pageIndex, pageSize }  = pagination
        const createPaginationDetails = () => {
            var currentData =  data;
            var newFirst =  data.length > 0 ? (pageIndex * pageSize + 1) : 0
            var newLast = 0

            if(currentData.length > 0){
                    newLast =   (pageIndex + 1) * pageSize
                    if(newLast > currentData.length)
                        newLast = currentData.length
            }
            setFirstRowOnPage(newFirst || 0)
            setLastRowOnPage(newLast || 0)
        }
        createPaginationDetails()

        
    },[pagination, data, loading])


    useEffect(()=> {
        if(!data)
            return;
        if(startPage)
            setPageIndex(startPage)
        else resetPageIndex(true);
    }, [data, globalFilter, resetPageIndex, startPage,setPageIndex])

    useEffect(()=> {
        setColumnFilters(defaultFilter || [])
    }, [defaultFilter])

    useEffect(() => {
        (customPageSize) && resetPageIndex((customPageSize));
    }, [customPageSize, resetPageIndex]);



    useEffect(()=> {
        if(isMultipleSelection && onSetRowSelected){
            const { flatRows : selectedRowModel} = getSelectedRowModel()
            const selectedRows = selectedRowModel.map((_row) => _row.original)
            onSetRowSelected(selectedRows)
        }
     //eslint-disable-next-line 
    },[ isMultipleSelection, rowSelection])

    useEffect(()=> {
        const elSearch = document.getElementById("search-bar")
        if(elSearch && !loading){
            elSearch.focus()
        }
    //eslint-disable-next-line 
    },[])

    return (
        <React.Fragment>
            <div className="row py-2 mx-0 my-1 border border-dashed border-end-0 border-start-0">
                {isGlobalFilter && <Col style={{ minWidth: "8rem"}}>
                    <GlobalFilter
                        preGlobalFilteredRows = { getPreFilteredRowModel().rows }
                        onChange = { setGlobalFilter }
                        filter = { globalFilter || "" } />
                </Col>}
                {children}
            </div>
            <div className={divClass} >
                <Table hover className={tableClass}>
                    <thead className={theadClass}>
                        {getHeaderGroups().map((headerGroup, index) => (
                            <tr key = { headerGroup.id } className ={ `${trClass}` }>

                                {/* Check Column */}
                                { isMultipleSelection &&
                                <th  key="header_selected"
                                    className={ `${thClass}` } >
                                    <CheckBoxFilter
                                      checked={ table.getIsAllRowsSelected()}
                                      indeterminate={ table.getIsSomeRowsSelected()}
                                      onChange={ table.getToggleAllRowsSelectedHandler()}/>
                                </th>}
                                {headerGroup.headers.map((header) => {
                                    if(!header.column.getIsVisible()){
                                        return null;
                                    }
                                    return (<th  key={header.id}
                                        style={{ 
                                            width: `${header.getSize()}px`, 
                                        }}
                                        className={ `${thClass}` } {...{
                                        onClick: header.column.getToggleSortingHandler(),
                                        }}>
                                            {header.isPlaceholder ? null : (
                                            <React.Fragment>
                                                {flexRender(
                                                    header.column.columnDef.header,
                                                    header.getContext()
                                                )}

                                                {{
                                                    asc: '▲',
                                                    desc: '▼',
                                                    all : '↓↑'
                                                }[header.column.getIsSorted() || (header.column.getCanSort() ? "all" : null)] ?? null }

                                                { header.column.getCanFilter() ? (
                                                    <div>
                                                        {/* <Filter column={header.column} table={table} /> */}
                                                    </div>
                                                ) : null}

                                                {header.column.tooltipText}
                                            </React.Fragment>
                                            )}
                                    </th>)
                                })}
                            </tr>
                        ))}
                    </thead>

                    <tbody className="">

                        {getRowModel().rows.map((row) => {
                            return (
                                <Fragment key={ row.id }>
                                    <tr
                                        className={classnames({
                                            "bg-primary-subtle" : row.getIsSelected()
                                        })}>
                                        { isMultipleSelection &&
                                            <td
                                                className={ `${thClass}` } >
                                                    <CheckBoxFilter {...{
                                                        checked : row.getIsSelected(),
                                                        disabled : !row.getCanSelect(),
                                                        indeterminate: row.getIsSomeSelected(),
                                                        onChange : row.getToggleSelectedHandler() }} />
                                            </td>}

                                        {row.getVisibleCells().map((cell) => {
                                            return (
                                            <td key={cell.id}>
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </td>
                                            );
                                        })}
                                    </tr>
                                </Fragment>
                            )
                        })}

                        {!loading &&  <TableSearchNoResult data={ getRowModel().rows } /> }
                    </tbody>
                </Table>
                {loading && <SearchNoResult />}
            </div>
            <div className='d-flex flex-column flex-md-row align-self-center  justify-content-between  mt-2 pb-2'>
                <Pagination listClassName=" mb-0">
                    <PaginationItem disabled={ pagination.pageIndex === 0 }>
                        <PaginationLink onClick={ ()=> { setPageIndex(0) }}> {"<<"} </PaginationLink>
                    </PaginationItem>
                    <PaginationItem disabled={ !getCanPreviousPage() }>
                        <PaginationLink onClick={ ()=> previousPage() } > ←  Ant. </PaginationLink>
                    </PaginationItem>
                    <PaginationItem >
                        <PaginationLink> Página{" "}<strong>{ pagination.pageIndex + 1 } of {getPageOptions().length} </strong> </PaginationLink>
                    </PaginationItem>
                    <PaginationItem disabled={!getCanNextPage()}>
                        <PaginationLink  onClick={()  => nextPage()  }> Sig  → </PaginationLink>
                    </PaginationItem>
                    <PaginationItem disabled={ (pagination.pageIndex + 1) === getPageOptions().length }>
                        <PaginationLink onClick={ ()=> setPageIndex( getPageOptions().length - 1)}> {">>"} </PaginationLink>
                    </PaginationItem>
                </Pagination>

                {/* Legends */}
                <div className={"flex-grow-1  " +  (showLengend ? "" : "d-none")  } >
                    <Row>
                        <Col lg={12}>
                            <div className="d-flex flex-row align-self-center justify-content-end">
                                    {/* page report template */}
                                <div className="me-2 align-self-center">
                                    Mostrando <strong>{ firstRowOnPage }</strong> a <strong>{ lastRowOnPage }</strong> de <strong>{ data.length }</strong>
                                </div>

                                {/* Rows per page */}
                                { <Input type="select" className="form-select form-select-sm" style={{maxWidth: "5rem"}}
                                    value={pagination.pageSize}
                                    onChange={(evt) => setPageSize(Number(evt.target.value))}
                                    >
                                    {(rowsPerPageOptions || [customPageSize,50,100]).map((pag, index)=> {
                                        return (<option  value={pag} key={index}>{pag}</option>)
                                    })}
                                    <option value={data.length}>Todo</option>
                                </Input> }
                                
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>

        </React.Fragment>
    )
}


export default TableContainer