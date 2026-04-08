import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react"

export const ImgMotion = ({children, className}) => {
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