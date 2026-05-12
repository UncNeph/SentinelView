export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type OrganizationRole = "owner" | "admin" | "member";

export interface Database {
  public: {
    Tables: {
      organizations: {
        Row: {
          id: string;
          name: string;
          industry: string | null;
          employee_count: number | null;
          compliance_targets: Json;
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          id?: string;
          name: string;
          industry?: string | null;
          employee_count?: number | null;
          compliance_targets?: Json;
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          id?: string;
          name?: string;
          industry?: string | null;
          employee_count?: number | null;
          compliance_targets?: Json;
          created_at?: string;
          created_by?: string | null;
        };
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          organization_id: string | null;
          role: OrganizationRole;
          full_name: string | null;
          created_at: string;
        };
        Insert: {
          id: string;
          organization_id?: string | null;
          role?: OrganizationRole;
          full_name?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string | null;
          role?: OrganizationRole;
          full_name?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "profiles_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
      assets: {
        Row: {
          id: string;
          organization_id: string;
          asset_type: string;
          criticality: string | null;
          vendor: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          asset_type: string;
          criticality?: string | null;
          vendor?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          asset_type?: string;
          criticality?: string | null;
          vendor?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      controls: {
        Row: {
          id: string;
          organization_id: string;
          control_name: string;
          implementation_status: string | null;
          evidence_status: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          control_name: string;
          implementation_status?: string | null;
          evidence_status?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          control_name?: string;
          implementation_status?: string | null;
          evidence_status?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      dependencies: {
        Row: {
          id: string;
          organization_id: string;
          source_entity: string;
          target_entity: string;
          dependency_type: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          source_entity: string;
          target_entity: string;
          dependency_type?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          source_entity?: string;
          target_entity?: string;
          dependency_type?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      scenarios: {
        Row: {
          id: string;
          organization_id: string;
          scenario_type: string;
          trigger_conditions: Json | null;
          severity: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          scenario_type: string;
          trigger_conditions?: Json | null;
          severity?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          scenario_type?: string;
          trigger_conditions?: Json | null;
          severity?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      findings: {
        Row: {
          id: string;
          organization_id: string;
          scenario_id: string | null;
          impact_summary: string | null;
          remediation_priority: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          scenario_id?: string | null;
          impact_summary?: string | null;
          remediation_priority?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          scenario_id?: string | null;
          impact_summary?: string | null;
          remediation_priority?: string | null;
          created_at?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          id: string;
          organization_id: string;
          report_type: string;
          generated_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          report_type: string;
          generated_at?: string;
        };
        Update: {
          id?: string;
          organization_id?: string;
          report_type?: string;
          generated_at?: string;
        };
        Relationships: [];
      };
      organization_operational_profiles: {
        Row: {
          organization_id: string;
          company_context: Json;
          security_maturity: Json;
          operational_dependencies: Json;
          compliance_selection: Json;
          asset_categorization: Json;
          profiling_version: string;
          completed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          organization_id: string;
          company_context?: Json;
          security_maturity?: Json;
          operational_dependencies?: Json;
          compliance_selection?: Json;
          asset_categorization?: Json;
          profiling_version?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          organization_id?: string;
          company_context?: Json;
          security_maturity?: Json;
          operational_dependencies?: Json;
          compliance_selection?: Json;
          asset_categorization?: Json;
          profiling_version?: string;
          completed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      organization_memory_entries: {
        Row: {
          id: string;
          organization_id: string;
          captured_at: string;
          trigger_kind: string;
          label: string | null;
          schema_version: string;
          payload: Json;
          created_at: string;
        };
        Insert: {
          id?: string;
          organization_id: string;
          captured_at?: string;
          trigger_kind: string;
          label?: string | null;
          schema_version?: string;
          payload: Json;
        };
        Update: {
          id?: string;
          organization_id?: string;
          captured_at?: string;
          trigger_kind?: string;
          label?: string | null;
          schema_version?: string;
          payload?: Json;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "organization_memory_entries_organization_id_fkey";
            columns: ["organization_id"];
            isOneToOne: false;
            referencedRelation: "organizations";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: Record<string, never>;
    Functions: {
      current_org_id: {
        Args: Record<string, never>;
        Returns: string | null;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
}

export type Tables<T extends keyof Database["public"]["Tables"]> =
  Database["public"]["Tables"][T]["Row"];

export type Organization = Tables<"organizations">;
export type Profile = Tables<"profiles">;
