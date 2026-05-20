import os
import zipfile

def zip_project(source_dir, output_zip):
    print(f"Compressing project from '{source_dir}' to '{output_zip}'...")
    
    # Excluded directories and files
    exclude_dirs = {'node_modules', 'dist', '.git', '.vite', '__pycache__'}
    exclude_files = {output_zip, 'zip_zen.py', '.DS_Store'}
    
    count = 0
    with zipfile.ZipFile(output_zip, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(source_dir):
            # Modify dirs in-place to prevent os.walk from visiting excluded folders
            dirs[:] = [d for d in dirs if d not in exclude_dirs]
            
            for file in files:
                if file in exclude_files or file.endswith('.pyc') or file.endswith('.zip'):
                    continue
                
                full_path = os.path.join(root, file)
                # Compute relative path to keep structure in the zip file
                rel_path = os.path.relpath(full_path, source_dir)
                
                zipf.write(full_path, rel_path)
                count += 1
                
    print(f"Zip created successfully. Packed {count} files.")

if __name__ == '__main__':
    # Determine the script directory
    script_dir = os.path.dirname(os.path.abspath(__file__))
    # Output path is one folder up
    parent_dir = os.path.dirname(script_dir)
    output_path = os.path.join(parent_dir, 'zen-suite.zip')
    
    zip_project(script_dir, output_path)
