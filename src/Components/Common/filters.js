import React from 'react';
import { useState } from 'react';
import { useEffect } from 'react';
import { Input } from 'reactstrap';

export const Filter = ({ column }) => {
  return (
    <div style={{ marginTop: 5 }}>
      {column.canFilter && column.render('Filter')}
    </div>
  );
};

export const DefaultColumnFilter = ({
  column: {
    filterValue,
    setFilter,
    preFilteredRows: { length },
  },
}) => {
  return (
    <Input
      value={filterValue || ''}
      onChange={(e) => {
        setFilter(e.target.value || undefined);
      }}
      placeholder={`search (${length}) ...`}
    />
  );
};

export const SelectColumnFilter = ({
  column: { filterValue, setFilter, preFilteredRows, id },
}) => {
  const options = React.useMemo(() => {
    const options = new Set();
    preFilteredRows.forEach((row) => {
      options.add(row.values[id]);
    });
    return [...options.values()];
  }, [id, preFilteredRows]);

  return (
    <select
      id='custom-select'
      className="form-select"
      value={filterValue}
      onChange={(e) => {
        setFilter(e.target.value || undefined);
      }}
    >
      <option value=''>All</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  );
};

export const CheckBoxFilter = React.forwardRef(({indeterminate, ...rest}, ref) => {
    const defaultRef = React.useRef();
    const resolvedRef = ref || defaultRef

    React.useEffect(() => {
        resolvedRef.current.indeterminate = indeterminate
    }, [resolvedRef, indeterminate])


    return (<><Input type={'checkbox'} ref={resolvedRef} {...rest}/></>
    )
});
CheckBoxFilter.displayName = "CheckBoxFilter"


export const GlobalFilter = ({
  preGlobalFilteredRows, 
  filter : initialValue, 
  onChange,
  debounce = 500,
  id = 0,
}) => {

  //const count = preGlobalFilteredRows.length;
  const count = preGlobalFilteredRows;
  const [valueInput, setValue] = useState(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      onChange(valueInput,id);
    }, debounce);

    return () => clearTimeout(timeout);

  //}, [debounce, valueInput]);
  }, [debounce, onchange,valueInput]);

  return (
    <React.Fragment>
      <div className="search-box">
          <Input type="text" placeholder={`Buscar en ${count} registros...`} 
            className="form-control search bg-light border-light"  
            autoComplete="off"
            onChange={(e) =>  setValue(e.target.value)}
            id="search-bar"
            value={ valueInput || ""}
            />
          <i className="ri-search-line search-icon"></i>
      </div>
    </React.Fragment>
  )
}