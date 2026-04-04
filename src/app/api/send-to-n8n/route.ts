import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";

interface N8nPayload {
  employee_id: string;
  full_name: string;
  email: string;
  role: string;
  department?: string;
  hire_date?: string;
  manager_email?: string;
}

/**
 * Sends employee data to n8n webhook for automation
 * Triggered when new employee is created in HR system
 */
export async function POST(request: NextRequest) {
  try {
    // Validate n8n configuration
    const n8nWebhookUrl = process.env.N8N_WEBHOOK_URL;
    const n8nWebhookSecret = process.env.N8N_WEBHOOK_SECRET;

    if (!n8nWebhookUrl || !n8nWebhookSecret) {
      console.warn("n8n configuration not found. Skipping webhook.");
      return NextResponse.json({
        success: true,
        warning: "n8n not configured - webhook skipped",
      });
    }

    // Parse request body
    const body: N8nPayload = await request.json();

    // Validate required fields
    const requiredFields = ["employee_id", "full_name", "email", "role"];
    const missingFields = requiredFields.filter(
      (field) => !body[field as keyof N8nPayload]
    );

    if (missingFields.length > 0) {
      console.error("Missing required fields for n8n:", missingFields);
      return NextResponse.json(
        { error: "Missing required fields", fields: missingFields },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email)) {
      console.error("Invalid email format:", body.email);
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Prepare payload
    const payload = JSON.stringify(body);

    // Generate HMAC signature for security
    const signature = crypto
      .createHmac("sha256", n8nWebhookSecret)
      .update(payload)
      .digest("hex");

    console.log("Sending employee data to n8n:", {
      employee_id: body.employee_id,
      full_name: body.full_name,
      email: body.email,
      timestamp: new Date().toISOString(),
    });

    // Send to n8n webhook
    const response = await fetch(n8nWebhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Webhook-Secret": signature,
        "User-Agent": "HR-Automation/1.0",
      },
      body: payload,
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`n8n responded with ${response.status}:`, errorText);
      throw new Error(
        `n8n webhook failed: ${response.status} - ${errorText}`
      );
    }

    const result = await response.json();

    console.log("n8n webhook processed successfully:", result);

    return NextResponse.json({
      success: true,
      employee_id: body.employee_id,
      message: "Employee data sent to n8n successfully",
      n8n_response: result,
    });
  } catch (error) {
    console.error("Error sending to n8n:", error);
    return NextResponse.json(
      {
        error: "Failed to send to n8n",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 }
    );
  }
}

// Handle unsupported methods
export async function GET() {
  return NextResponse.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}

export async function PUT() {
  return NextResponse.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}

export async function DELETE() {
  return NextResponse.json(
    { error: "Method not allowed" },
    { status: 405 }
  );
}
