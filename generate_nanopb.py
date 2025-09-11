#!/usr/bin/env python3
"""
Generate nanopb C code from Protocol Buffer definitions.
This script uses the ESP-IDF nanopb component to generate C code.
"""

import os
import sys
import subprocess
from pathlib import Path

def main():
    # Get the script directory
    script_dir = Path(__file__).absolute().parent
    project_root = script_dir
    
    # Paths
    proto_file = project_root / "smart-knob" / "proto" / "smartknob.proto"
    output_dir = project_root / "main" / "app" / "proto_gen"
    
    # Create output directory
    output_dir.mkdir(parents=True, exist_ok=True)
    
    # Check if proto file exists
    if not proto_file.exists():
        print(f"Error: Proto file not found at {proto_file}")
        sys.exit(1)
    
    # Find nanopb generator
    nanopb_generator = None
    
    # Try to find nanopb_generator in PATH first
    try:
        result = subprocess.run(["which", "nanopb_generator.py"], capture_output=True, text=True)
        if result.returncode == 0:
            nanopb_generator = Path(result.stdout.strip())
    except:
        pass
    
    # If not in PATH, try common locations
    if not nanopb_generator:
        possible_paths = [
            # System-installed nanopb
            Path("/usr/local/bin/nanopb_generator.py"),
            Path("/opt/homebrew/bin/nanopb_generator.py"),
            # ESP-IDF Python environment
            Path("/Users/dcronje/.espressif/python_env/idf6.0_py3.13_env/lib/python3.13/site-packages/nanopb/generator/nanopb_generator.py"),
            # ESP-IDF component (if it has generator)
            project_root / "managed_components" / "nikas-belogolov__nanopb" / "generator" / "nanopb_generator.py",
            project_root / "managed_components" / "nanopb" / "generator" / "nanopb_generator.py",
        ]
        
        for path in possible_paths:
            if path.exists():
                nanopb_generator = path
                break
    
    if not nanopb_generator:
        print("Error: nanopb generator not found.")
        print("Please install nanopb: pip3 install nanopb")
        print("Or make sure nanopb_generator.py is in your PATH")
        sys.exit(1)
    
    print(f"Using nanopb generator: {nanopb_generator}")
    print(f"Generating C code from: {proto_file}")
    print(f"Output directory: {output_dir}")
    
    # Generate C code
    try:
        cmd = [
            sys.executable,
            str(nanopb_generator),
            "-D", str(output_dir),
            str(proto_file.name)  # Use just the filename, not full path
        ]
        
        print(f"Running: {' '.join(cmd)}")
        print(f"Working directory: {proto_file.parent}")
        result = subprocess.run(cmd, cwd=proto_file.parent, check=True, capture_output=True, text=True)
        
        print("Generated files:")
        for file in output_dir.glob("*.c"):
            print(f"  {file.name}")
        for file in output_dir.glob("*.h"):
            print(f"  {file.name}")
            
        print("✅ nanopb C code generation completed successfully!")
        
    except subprocess.CalledProcessError as e:
        print(f"Error running nanopb generator: {e}")
        print(f"stdout: {e.stdout}")
        print(f"stderr: {e.stderr}")
        sys.exit(1)

if __name__ == "__main__":
    main()
