import React, { useState, useMemo, useEffect, useLayoutEffect, useRef } from 'react';
import { motion, AnimatePresence } from "motion/react"

export const SpanTextMotion = ({ children, className }) => {
    return (
        <motion.li
            className={className}
            initial={{
                x: 200
            }}
            animate={{
                x: 0
            }}
            transition={{
                duration:0.5
            }}
        >
            {children}
        </motion.li>
    )
}