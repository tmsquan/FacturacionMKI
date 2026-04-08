import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react"

export const LiTextMotion = ({ children, className , animar}) => {
    return (
        <motion.li
            className={className}
            key={animar}
            initial={{
                x: 100,
                opacity:0
            }}
            animate={{
                x: 0,
                opacity:1
            }}
            transition={{
                type: "spring",
                //mass: 0.90,
                //stiffness:100
                bounce:0.5
            }}
        >
            {children}
        </motion.li>
    )
}