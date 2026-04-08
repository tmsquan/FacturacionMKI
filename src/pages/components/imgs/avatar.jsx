import React from 'react'
import PropTypes from 'prop-types'
import brandAvatar from '../../../assets/images/pandadev/pandadev.png';

const Avatar = (props) => {
    return (
        <div className="rounded-circle border border-1" >
            <img src={brandAvatar} alt="" className='rounded-circle' style={{ width: props.size, height: "6rem" }} />
        </div>
    )
}

Avatar.propTypes = {
    size: PropTypes.string
}

export default Avatar;