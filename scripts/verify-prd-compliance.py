#!/usr/bin/env python3
"""
PRD Compliance Matrix Verification Script

Parses PRD_COMPLIANCE_MATRIX.md and verifies:
1. File paths exist
2. Symbols referenced can be found in files
3. Line numbers are approximately correct (within ±5 lines for multi-line ranges)

Usage: python scripts/verify-prd-compliance.py
Exit codes: 0 = all valid, 1 = errors found
"""

import re
import os
import sys
import subprocess
from pathlib import Path
from typing import List, Tuple, Optional

# ANSI color codes for output
RED = '\033[91m'
GREEN = '\033[92m'
YELLOW = '\033[93m'
RESET = '\033[0m'

def parse_prd_matrix(matrix_path: str) -> List[Tuple[str, str, str, str, str]]:
    """
    Parse PRD_COMPLIANCE_MATRIX.md and extract compliance entries.
    
    Returns:
        List of (fr_id, file_path, line_ref, symbol, notes) tuples
    """
    with open(matrix_path, 'r') as f:
        content = f.read()
    
    # Find the SDK Core section table
    entries = []
    
    # Regex to match table rows with flexible spacing and optional line numbers:
    # | FR-X | Description | Status | `file/path` line X | `symbol()` | 
    # | FR-X | Description | Status | `file/path` | `symbol()` |
    # The pattern handles: single line refs (e.g., "line 185"), ranges (e.g., "line 167-168"), or no line ref
    pattern = r'\|\s*(FR-\d+)\s*\|[^|]+\|[^|]+\|\s*`([^`]+)`(?:\s+line\s+([\d\-]+))?\s*\|\s*`([^`]+)`'
    
    for match in re.finditer(pattern, content):
        fr_id = match.group(1)
        file_path = match.group(2).strip()
        line_ref = match.group(3).strip() if match.group(3) else None  # None if no line number
        symbol = match.group(4).strip()
        
        entries.append((fr_id, file_path, line_ref, symbol, ""))
    
    return entries

def verify_file_exists(file_path: str) -> bool:
    """Check if the file exists in the repository."""
    repo_root = Path(__file__).parent.parent
    full_path = repo_root / file_path
    return full_path.exists()

def find_symbol_line(file_path: str, symbol: str) -> Optional[int]:
    """
    Use grep to find the line number where symbol is defined.
    Looks for actual declarations (async, class, const, etc.) not comments.
    
    Returns:
        Line number (1-indexed) or None if not found
    """
    repo_root = Path(__file__).parent.parent
    full_path = repo_root / file_path
    
    if not full_path.exists():
        return None
    
    # Extract the core symbol name (e.g., "recordConsent" from "recordConsent()")
    # Also handle assignments like "maxQueueSize = 100" -> "maxQueueSize"
    symbol_clean = symbol.replace('()', '').strip()
    if ' = ' in symbol_clean:
        symbol_clean = symbol_clean.split(' = ')[0].strip()
    
    try:
        # Read file and search for declaration patterns
        with open(full_path, 'r') as f:
            lines = f.readlines()
        
        # Patterns to match actual declarations (not comments/examples)
        declaration_patterns = [
            rf'^\s*async\s+{symbol_clean}\s*\(',  # async method
            rf'^\s*{symbol_clean}\s*\([^)]*\)\s*{{',  # regular function
            rf'^\s*(export\s+)?class\s+{symbol_clean}',  # class declaration
            rf'^\s*(private|public|protected)\s+{symbol_clean}\s*:',  # class property
            rf'^\s*const\s+{symbol_clean}\s*=',  # const declaration
            rf'^\s*{symbol_clean}\s*:\s*\w+\s*=',  # object property with value
            rf'{symbol_clean}\s*:\s*options\.{symbol_clean}',  # config property: options.prop pattern
        ]
        
        in_block_comment = False
        for line_num, line in enumerate(lines, start=1):
            stripped = line.strip()
            
            # Handle block comment transitions
            # Check for single-line block comment (/* ... */ on same line)
            if '/*' in line and '*/' in line:
                # If both markers on same line, skip this line entirely
                continue
            
            # Check for block comment start
            if '/*' in line:
                in_block_comment = True
                continue
            
            # Check for block comment end
            if '*/' in line:
                in_block_comment = False
                continue
            
            # Skip lines inside block comments
            if in_block_comment:
                continue
            
            # Skip single-line comments and lines starting with * (JSDoc continuation)
            if stripped.startswith('//') or stripped.startswith('*'):
                continue
            
            # Check if any declaration pattern matches
            for pattern in declaration_patterns:
                if re.search(pattern, line):
                    return line_num
        
        # Fallback: just search for the symbol if no declaration found
        in_block_comment = False
        for line_num, line in enumerate(lines, start=1):
            # Handle block comment transitions
            if '/*' in line and '*/' in line:
                continue
            if '/*' in line:
                in_block_comment = True
                continue
            if '*/' in line:
                in_block_comment = False
                continue
            if in_block_comment:
                continue
            
            if symbol_clean in line and not line.strip().startswith('//'):
                return line_num
        
        return None
    except Exception as e:
        print(f"{YELLOW}Warning: Failed to search for '{symbol_clean}' in {file_path}: {e}{RESET}")
        return None

def parse_line_ref(line_ref: str) -> Tuple[int, Optional[int]]:
    """
    Parse line reference like "185" or "167-168" into (start, end).
    
    Returns:
        (start_line, end_line) where end_line is None for single line refs
    """
    if '-' in line_ref:
        parts = line_ref.split('-')
        return (int(parts[0]), int(parts[1]))
    else:
        return (int(line_ref), None)

def verify_line_number(file_path: str, line_ref: str, symbol: str) -> Tuple[bool, Optional[int], str]:
    """
    Verify that the symbol is found at approximately the documented line.
    
    Returns:
        (is_valid, actual_line, message)
    """
    actual_line = find_symbol_line(file_path, symbol)
    
    if actual_line is None:
        return (False, None, f"Symbol '{symbol}' not found in file")
    
    start_line, end_line = parse_line_ref(line_ref)
    
    # For single line refs, allow ±5 lines tolerance
    if end_line is None:
        if abs(actual_line - start_line) <= 5:
            return (True, actual_line, "OK")
        else:
            return (False, actual_line, f"Line mismatch: documented={start_line}, actual={actual_line}")
    
    # For range refs, check if actual is within or near the range
    lower_bound = max(1, start_line - 5)
    upper_bound = end_line + 5
    if lower_bound <= actual_line <= upper_bound:
        return (True, actual_line, "OK")
    else:
        return (False, actual_line, f"Line mismatch: documented={start_line}-{end_line}, actual={actual_line}")

def main():
    """Main verification function."""
    repo_root = Path(__file__).parent.parent
    matrix_path = repo_root / "PRD_COMPLIANCE_MATRIX.md"
    
    if not matrix_path.exists():
        print(f"{RED}ERROR: PRD_COMPLIANCE_MATRIX.md not found at {matrix_path}{RESET}")
        sys.exit(1)
    
    print(f"🔍 Verifying PRD Compliance Matrix...\n")
    
    entries = parse_prd_matrix(str(matrix_path))
    
    if not entries:
        print(f"{YELLOW}WARNING: No entries found in PRD_COMPLIANCE_MATRIX.md{RESET}")
        sys.exit(1)
    
    print(f"Found {len(entries)} entries to verify\n")
    
    all_valid = True
    errors = []
    
    for fr_id, file_path, line_ref, symbol, notes in entries:
        line_desc = f"line {line_ref}" if line_ref else "(no line number)"
        print(f"Checking {fr_id}: {file_path} {line_desc} ({symbol})")
        
        # Check file exists
        if not verify_file_exists(file_path):
            error_msg = f"  {RED}✗ File not found: {file_path}{RESET}"
            print(error_msg)
            errors.append((fr_id, file_path, "File not found"))
            all_valid = False
            continue
        
        # If no line number provided, skip line verification but mark as info
        if line_ref is None:
            print(f"  {YELLOW}ℹ File exists, skipping line verification (no line number provided){RESET}")
            continue
        
        # Verify symbol and line number
        is_valid, actual_line, message = verify_line_number(file_path, line_ref, symbol)
        
        if is_valid:
            print(f"  {GREEN}✓ {message}{RESET}")
        else:
            error_msg = f"  {RED}✗ {message}{RESET}"
            print(error_msg)
            errors.append((fr_id, file_path, message))
            all_valid = False
    
    print()
    
    if all_valid:
        print(f"{GREEN}✅ All PRD compliance entries verified successfully!{RESET}")
        sys.exit(0)
    else:
        print(f"{RED}❌ Found {len(errors)} error(s):{RESET}\n")
        for fr_id, file_path, error in errors:
            print(f"  {fr_id} ({file_path}): {error}")
        
        print(f"\n{YELLOW}Please update PRD_COMPLIANCE_MATRIX.md with correct line numbers.{RESET}")
        sys.exit(1)

if __name__ == "__main__":
    main()
