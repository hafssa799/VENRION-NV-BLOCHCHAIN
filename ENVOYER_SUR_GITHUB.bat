@echo off
chcp 65001 > nul
echo ===================================================
echo     ENVOI DU PROJET MEDICHAIN VERS GITHUB
echo ===================================================
echo.

echo [1/5] Initialisation de Git...
git init
echo.

echo [2/5] Ajout des fichiers...
git add .
echo.

echo [3/5] Creation de la sauvegarde (commit)...
git commit -m "Version finale - Corrections Dashboard Patient, RDV et Simulation IPFS"
echo.

echo [4/5] Configuration du lien GitHub...
git branch -M main
git remote add origin https://github.com/hafssa799/VENRION-NV-BLOCHCHAIN.git 2>nul
git remote set-url origin https://github.com/hafssa799/VENRION-NV-BLOCHCHAIN.git
echo.

echo [5/5] Envoi en cours vers GitHub (patientez quelques secondes)...
git push -u origin main -f
echo.

echo ===================================================
echo               ENVOI TERMINE !
echo ===================================================
pause
