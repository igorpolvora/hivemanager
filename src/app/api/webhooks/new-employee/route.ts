import { NextRequest, NextResponse } from "next/server";

interface NewEmployeeWebhookData {
  employee_id: string;
  full_name: string;
  email: string;
  role: string;
  manager_email: string;
}

export async function POST(request: NextRequest) {
  try {
    // Validate webhook secret
    const webhookSecret = request.headers.get("x-webhook-secret");
    const expectedSecret = process.env.WEBHOOK_SECRET;

    if (!webhookSecret || webhookSecret !== expectedSecret) {
      console.error("Invalid webhook secret");
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Parse request body
    const body: NewEmployeeWebhookData = await request.json();

    // Validate required fields
    const requiredFields = ["employee_id", "full_name", "email", "role", "manager_email"];
    const missingFields = requiredFields.filter(field => !body[field as keyof NewEmployeeWebhookData]);

    if (missingFields.length > 0) {
      console.error("Missing required fields:", missingFields);
      return NextResponse.json(
        { error: "Missing required fields", fields: missingFields },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(body.email) || !emailRegex.test(body.manager_email)) {
      console.error("Invalid email format");
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Log the webhook call for monitoring
    console.log("New employee webhook received:", {
      employee_id: body.employee_id,
      full_name: body.full_name,
      email: body.email,
      role: body.role,
      manager_email: body.manager_email,
      timestamp: new Date().toISOString(),
    });

    // Here you could add additional processing if needed
    // For example, updating internal systems, sending notifications, etc.

    // Return success response
    return NextResponse.json({
      success: true,
      employee_id: body.employee_id,
      message: "New employee webhook processed successfully",
    });

  } catch (error) {
    console.error("Webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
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