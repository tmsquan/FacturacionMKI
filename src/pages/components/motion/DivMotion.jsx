import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react"

export const DivMotion = ({ children, className }) => {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0, }}
            transition={{
                type: "spring",
                mass: 0.20,
            }}
            animate={{ opacity: 1, scale: 1, }}
            exit={{ opacity: 0 }}
            className={className}
        >
            {children}
        </motion.div>
    )
}
export const LayoutImgMotion = ({ children, className ,animar}) => {
    return (
        <motion.div
            initial={{ scale: 1 }}
            whileHover={{ scale: 1.1 }} // Escala al 110% cuando el mouse entra
            transition={{ 
                type: "spring", 
                stiffness: 300 
            }}
            className={className}
        >
            {children}
        </motion.div>
    )
}

//export DivMotion;

