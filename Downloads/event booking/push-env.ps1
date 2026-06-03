$envVars = @{
    "VITE_FIREBASE_API_KEY" = "AIzaSyARtjVW-u-3KR5KHWrH1j30_Ra3HdciLoc"
    "VITE_FIREBASE_AUTH_DOMAIN" = "pulse-events-cc136.firebaseapp.com"
    "VITE_FIREBASE_PROJECT_ID" = "pulse-events-cc136"
    "VITE_FIREBASE_STORAGE_BUCKET" = "pulse-events-cc136.firebasestorage.app"
    "VITE_FIREBASE_MESSAGING_SENDER_ID" = "1068069860359"
    "VITE_FIREBASE_APP_ID" = "1:1068069860359:web:5ad6d43e03aa92e70ee6a2"
    "VITE_FIREBASE_MEASUREMENT_ID" = "G-TJ8DTKC4PG"
    "VITE_RAZORPAY_KEY_ID" = "rzp_test_Sx72kHxEx1xSPb"
    "RAZORPAY_KEY_ID" = "rzp_test_Sx72kHxEx1xSPb"
    "RAZORPAY_KEY_SECRET" = "HXohWOf2X443eO6eOS51Msml"
    "FIREBASE_PROJECT_ID" = "pulse-events-cc136"
    "FIREBASE_CLIENT_EMAIL" = "firebase-adminsdk-fbsvc@pulse-events-cc136.iam.gserviceaccount.com"
    "FIREBASE_PRIVATE_KEY" = "-----BEGIN PRIVATE KEY-----\nMIIEvAIBADANBgkqhkiG9w0BAQEFAASCBKYwggSiAgEAAoIBAQDP+JRqOHDqNNOt\np00cqxEXmD7UzUO0t2tjmOEZz+6cInBeEpCVROTC2lf4+9aT5Q24JRfvM4DJjrfS\n8gXvENEDVgqhVnKEJ+e3XIBbhwLlctwKVMs24b/rOZ2/TkZG91hFk+vz/hMjKiid\nodUmspJ7QUjVjijOnoVvt4oUvTN9666hq9y/fP93z1AuVVxzzJc4LuNrYAgKggl4\nfc6AxoJc4c5i7hzeaOIjV70gxxBVWDZpgc8QV+ixWAEebaOj+4PCPTEY4oTRIlrs\n9pKrtBkCAy4T5TvFkIvjGvnHVxiPUz4LZK8T0kCErKlceSmCFgnhXpR6vbKPnQyb\nU1/kUazHAgMBAAECggEAPBi++nrY1jTxvkqME+6y/7h035V5LS2bkKpK0eSuNNwW\n0HhY42mHGW9y4HYVqaMU9dNyOSMO4i+lmwVpBY48d9RTOg/7A4lsgiXuyYQYKCmq\nwCmEl5Vgmh6KIRADatpq3aBDHLyc1xqFphdvusD7ZzaUT3HHBP313TSSaC/MQ2Rj\n/btO6z+d2tk0hL3vBDT8P2NMIpvM++XrgwPFgjMCofQUifMfrBjfs+JubQocyA/Z\nQPzwusS8UHb4XMLzCx42gMItfAxDGTsusJv1RFgzWSVZ1qCX/dp45TKBYIQYz51i\nzvJ7xSF29jAsmLwA2QQR3I5zwuHso+oVlHnyv4LOIQKBgQD0VLFVQiwJFKHTr94m\nqm00pRLDH88MXQ1Lj/DpvKLj053DaBnjZ8XaUJqWVsBeZD9M6T7WCdlmseIqOSOg\njECUAlxOO1VXqNhRPwJS1hVJP0whGITfRQiw912wzSnFWrRxMPdi/jrLybL9mu6I\njHDBHhvnYug8bg4y0JmZ1SXtWQKBgQDZ51WTijR6o6Sq8R4TuEk8nJQW6kQgXnIg\nmkrB6u2eMuCgWd0Y5WTuuVLX6A4vtYCaVFpqmxbI3nWjlfLu3oGEnxM5Igk6Kxjc\nc6gXfkaLZXyj+dtIpuNOcspO9yEPWaEemrawaytrpq7oKxSR6fscQPHV3yvmkwQ/\nAWzQVxCHHwKBgFNulDuD5BuZswThOh/D9JSUhcqhkwcqwz55QY/fPVREz8uJQcXY\nisRY3+DUcM4Kt17hCvb12AnsVkmKx3KsUeT4xWJlemf7nRppRLbaqdwgRDPM9ppz\nLVuYrKKR/GCK77DzQpbIL3WlQ3y8KhXwtxQK3wZtTNZN0oVhnAHeuhvJAoGAVJeM\nD0Td7qZMrNgCFyG5vMAEdYjofbBsmd+MGg/7wyh5L4bzYFDdiBeF46+AomDR1hfd\nKfmfNMe335O8xaK3oSaoLcvazSwh8KMtpEEvXbo+UuISkPfI0pGZnGIwAWeINvtU\n5NQV/SquSA9BYwv0ohlMSPzkbBSy10rUVWUXU30CgYA4LN66OnD3Er3+ev4VgkuI\nwzhbWanT2AJYk9+L6sPQOZD91gTs613cm4HTDpBridIgTxC4lCvmb4YtwTwqTO3G\nabWs9lOzBl5QY3FHsJUEqcR8F3l/TobQW2vPRul4ayf8Fq85ayv89SuIdcQs9ljl\nkWJpLJmi0W+JXZ8B2/dNyA==\n-----END PRIVATE KEY-----\n"
}

foreach ($key in $envVars.Keys) {
    $value = $envVars[$key]
    Write-Host "Adding $key..."
    $value | npx vercel env add $key production
}

Write-Host "Triggering Vercel deployment to apply environment variables..."
npx vercel --prod --yes
