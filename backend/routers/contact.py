from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
import httpx
from database import get_db
from models.contact import ContactSubmission as ContactModel
from schemas.contact import ContactRequest, ContactResponse
from config import settings
from utils.limiter import DatabaseRateLimiter

# Rate Limit: 3 submissions per hour
contact_limiter = DatabaseRateLimiter(max_requests=3, window_seconds=3600, scope="contact")

router = APIRouter(prefix="/api/contact", tags=["Contact"])

async def send_email_notification(req: ContactRequest) -> bool:
    if not settings.RESEND_API_KEY or settings.RESEND_API_KEY.strip() == "" or settings.RESEND_API_KEY == "your_resend_key":
        print("\n=== DEV EMAIL NOTIFICATION FALLBACK ===")
        print(f"To: {settings.CONTACT_EMAIL}")
        print(f"Subject: [Portfolio Contact] {req.subject}")
        print(f"From: {req.name} <{req.email}>")
        if req.company:
            print(f"Company: {req.company}")
        print(f"Message:\n{req.message}")
        print("=======================================\n")
        return True

    # Use httpx to call Resend API
    url = "https://api.resend.com/emails"
    headers = {
        "Authorization": f"Bearer {settings.RESEND_API_KEY}",
        "Content-Type": "application/json"
    }
    
    # Resend sandbox only allows sending from onboarding@resend.dev to verified emails
    from_email = "onboarding@resend.dev"
    
    company_name = req.company if req.company and req.company.strip() != "" else "N/A"
    
    html_content = f"""
    <div style="background-color: #11131a; color: #e1e2ec; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; padding: 30px 15px; min-height: 100%;">
        <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 580px; background-color: #161821; border: 1px solid #424753; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 15px rgba(0, 0, 0, 0.4);">
            <!-- Header -->
            <tr>
                <td style="padding: 25px 30px; background-color: #1b1e2b; border-bottom: 1px solid #424753;">
                    <div style="display: inline-block; padding: 4px 8px; background-color: rgba(82, 141, 255, 0.12); border: 1px solid rgba(82, 141, 255, 0.25); border-radius: 4px; color: #528dff; font-size: 10px; font-weight: 600; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 8px;">
                        Inbox Alert
                    </div>
                    <h1 style="color: #e1e2ec; font-size: 18px; font-weight: 600; margin: 0; letter-spacing: 0.5px;">
                        New Portfolio Inquiry
                    </h1>
                </td>
            </tr>
            
            <!-- Body -->
            <tr>
                <td style="padding: 30px 30px;">
                    <table border="0" cellpadding="0" cellspacing="0" width="100%">
                        <!-- Metadata Fields -->
                        <tr>
                            <td style="padding-bottom: 20px;">
                                <table border="0" cellpadding="0" cellspacing="0" width="100%">
                                    <tr>
                                        <td width="28%" style="color: #9094a6; font-size: 13px; font-weight: 500; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">From:</td>
                                        <td width="72%" style="color: #e1e2ec; font-size: 14px; font-weight: 600; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">{req.name}</td>
                                    </tr>
                                    <tr>
                                        <td style="color: #9094a6; font-size: 13px; font-weight: 500; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">Email:</td>
                                        <td style="color: #528dff; font-size: 14px; font-weight: 500; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">
                                            <a href="mailto:{req.email}" style="color: #528dff; text-decoration: none; font-weight: 600;">{req.email}</a>
                                        </td>
                                    </tr>
                                    <tr>
                                        <td style="color: #9094a6; font-size: 13px; font-weight: 500; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">Company:</td>
                                        <td style="color: #e1e2ec; font-size: 14px; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">{company_name}</td>
                                    </tr>
                                    <tr>
                                        <td style="color: #9094a6; font-size: 13px; font-weight: 500; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">Subject:</td>
                                        <td style="color: #afc6ff; font-size: 14px; font-weight: 600; padding: 8px 0; border-bottom: 1px solid rgba(66, 71, 83, 0.2);">{req.subject}</td>
                                    </tr>
                                </table>
                            </td>
                        </tr>
                        
                        <!-- Message Container -->
                        <tr>
                            <td style="padding-top: 10px; padding-bottom: 8px;">
                                <h3 style="color: #9094a6; font-size: 13px; font-weight: 500; margin: 0 0 8px 0;">Message:</h3>
                            </td>
                        </tr>
                        <tr>
                            <td style="background-color: #12141c; border: 1px solid #424753; border-radius: 6px; padding: 18px; color: #cbd1e6; font-size: 14px; line-height: 1.5; white-space: pre-wrap; word-break: break-word;">{req.message}</td>
                        </tr>
                    </table>
                </td>
            </tr>
        </table>
    </div>
    """
    
    body = {
        "from": f"Portfolio Alert <{from_email}>",
        "to": settings.CONTACT_EMAIL,
        "subject": f"Portfolio Inquiry: {req.subject} ({req.name})",
        "html": html_content
    }

    try:
        async with httpx.AsyncClient() as client:
            resp = await client.post(url, headers=headers, json=body, timeout=10.0)
            if resp.status_code == 200 or resp.status_code == 201:
                return True
            else:
                print(f"Resend email API returned error status {resp.status_code}: {resp.text}")
                return False
    except Exception as e:
        print(f"Failed to send email via Resend API: {e}")
        return False

@router.post("", response_model=ContactResponse, dependencies=[Depends(contact_limiter)])
async def submit_contact(
    req: ContactRequest,
    db: Session = Depends(get_db)
):
    try:
        # 1. Save to database
        db_submission = ContactModel(
            name=req.name,
            email=req.email,
            company=req.company,
            subject=req.subject,
            message=req.message
        )
        db.add(db_submission)
        db.commit()
    except Exception as e:
        db.rollback()
        print(f"Failed to save contact submission: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to record contact form submission. Please try again."
        )

    # 2. Try sending email
    email_success = await send_email_notification(req)
    if not email_success:
        # We still return 400 as per specification: "Failed to deliver message. Please try again or email directly."
        # If API key is present but fails to deliver.
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Failed to deliver message. Please try again or email directly."
        )

    return ContactResponse(
        success=True,
        message="Your message has been received. I typically respond within two business days."
    )
