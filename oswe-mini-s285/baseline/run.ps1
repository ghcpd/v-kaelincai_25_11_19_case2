# Run baseline server and tests
Start-Process -NoNewWindow -FilePath powershell -ArgumentList "-c cd $PWD; npm start" -PassThru | Out-Null
Start-Sleep -s 2
npm test
