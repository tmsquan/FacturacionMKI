import React from 'react';
import { InputMask, useMask } from '@react-input/mask';
//import { input } from 'motion/react-client';

const Input = (props) => {
    //console.log(props.replacement);
    
    /*const { ref } = useMask({
        mask: props.mask,
        replacement: props.replacement,
        showMask: true,
        //placeholder: ""
    });*/
    //
    //maskChar={(props.maskChar === undefined || props.maskChar === null) ? '_' : props.maskChar}
    /*
    <InputMask 
            mask={props.mask} 
            placeholder={props.placeholder}
            {...props}
        >
            {(inputProps) => <input {...inputProps} />}
        </InputMask>
    
    */
    return (
        <InputMask
            mask={props.mask}
            replacement={props.replacement}
            placeholder={props.placeholder}
            {...props}
        />
    )
    //return (<input ref={ref} {...props} />);
}

export default Input;